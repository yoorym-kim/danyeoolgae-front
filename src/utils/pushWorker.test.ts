import { beforeEach, describe, expect, it, vi } from 'vitest'
import code from '../../public/push-sw.js?raw'

type Handler = (event: { waitUntil: (work: Promise<unknown>) => void; [key: string]: unknown }) => void

const showNotification = vi.fn<(title: string, options: object) => Promise<void>>()
const openWindow = vi.fn<(path: string) => Promise<void>>()
let tabs: { focused: boolean; focus: () => Promise<void>; postMessage: (data: unknown) => void }[] = []
const handlers: Record<string, Handler> = {}
new Function('self', code)({
  location: { origin: 'https://app.example' },
  registration: { showNotification },
  clients: { matchAll: async () => tabs, openWindow },
  addEventListener: (name: string, handler: Handler) => (handlers[name] = handler),
})

async function fire(name: string, event: Record<string, unknown>) {
  let work: Promise<unknown> = Promise.resolve()
  handlers[name]({ ...event, waitUntil: (p) => (work = p) })
  await work
}
const click = (path: string) => fire('notificationclick', { notification: { close: vi.fn(), data: { path } } })

describe('N003 푸시 표시와 누르기', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    tabs = []
  })

  it('받은 제목과 내용을 띄운다', async () => {
    await fire('push', { data: { json: () => ({ title: '분석 완료', body: '리포트를 볼 수 있어요.', url: '/sessions/1', tag: 's1' }) } })
    expect(showNotification).toHaveBeenCalledWith('분석 완료', expect.objectContaining({ body: '리포트를 볼 수 있어요.', tag: 's1', data: { path: '/sessions/1' } }))
  })

  it('내용을 읽지 못해도 알림은 띄운다', async () => {
    await fire('push', { data: { json: () => { throw new Error('bad') } } })
    expect(showNotification).toHaveBeenCalledWith('다녀올개!', expect.objectContaining({ data: { path: '/' } }))
  })

  it('열린 탭이 있으면 그 탭을 쓰고 새 창을 열지 않는다', async () => {
    const tab = { focused: true, focus: vi.fn(async () => undefined), postMessage: vi.fn() }
    tabs = [{ ...tab, focused: false, postMessage: vi.fn() }, tab]
    await click('/sessions/1?petId=2')
    expect(tab.postMessage).toHaveBeenCalledWith({ type: 'open', path: '/sessions/1?petId=2' })
    expect(openWindow).not.toHaveBeenCalled()
  })

  it('열린 탭이 없으면 새로 열고, 다른 사이트 주소면 홈을 연다', async () => {
    await click('/sessions/1')
    await click('https://evil.example/x')
    await click('//evil.example/x')
    expect(openWindow.mock.calls.map((c) => c[0])).toEqual(['/sessions/1', '/', '/'])
  })
})
