import { beforeEach, describe, expect, it, vi } from 'vitest'
import { openPath, pushSupport, sameKey, turnOffPush } from './push'

const remove = vi.hoisted(() => vi.fn())
vi.mock('../lib/api/push', () => ({ deletePushSubscription: remove, addPushSubscription: vi.fn(), getPushKey: vi.fn() }))

describe('N005 이 기기에서 푸시 받기', () => {
  it('받을 수 없는 까닭을 나눈다', () => {
    expect(pushSupport({ hasPush: true, ios: true, installed: true })).toBe('ok')
    expect(pushSupport({ hasPush: false, ios: true, installed: false })).toBe('install')
    expect(pushSupport({ hasPush: false, ios: true, installed: true })).toBe('unsupported')
    expect(pushSupport({ hasPush: false, ios: false, installed: false })).toBe('unsupported')
  })

  it('서버 키가 바뀐 구독을 알아본다', () => {
    const bytes = new Uint8Array([251, 255, 1]).buffer
    expect(sameKey(bytes, '-_8B')).toBe(true)
    expect(sameKey(bytes, 'AAAA')).toBe(false)
    expect(sameKey(null, 'AAAA')).toBe(true)
  })

  it('앱 안의 경로만 연다', () => {
    expect(openPath({ type: 'open', path: '/sessions/1' })).toBe('/sessions/1')
    for (const path of ['//evil.example', '/\\evil.example', 'https://evil.example', undefined]) expect(openPath({ type: 'open', path })).toBeNull()
    expect(openPath(null)).toBeNull()
    expect(openPath({ type: 'other', path: '/' })).toBeNull()
  })
})

describe('N005 푸시 끄기', () => {
  const unsubscribe = vi.fn()
  const store = new Map<string, string>()

  beforeEach(() => {
    vi.clearAllMocks()
    store.set('dyg.push', '7')
    vi.stubGlobal('localStorage', { getItem: (k: string) => store.get(k) ?? null, removeItem: (k: string) => store.delete(k) })
    vi.stubGlobal('navigator', { userAgent: '', maxTouchPoints: 0, serviceWorker: { getRegistration: async () => ({ pushManager: { getSubscription: async () => ({ unsubscribe }) } }) } })
    vi.stubGlobal('window', { PushManager: 1, Notification: 1, matchMedia: () => ({ matches: false }) })
  })

  it('서버에서 지우고 브라우저 구독도 끊는다', async () => {
    remove.mockResolvedValue(null)
    await turnOffPush()
    expect(remove).toHaveBeenCalledWith(7)
    expect(unsubscribe).toHaveBeenCalled()
    expect(store.size).toBe(0)
  })

  it('서버에 닿지 않아도 브라우저 구독은 끊는다', async () => {
    remove.mockRejectedValue(new Error('offline'))
    await turnOffPush()
    expect(unsubscribe).toHaveBeenCalled()
  })

  it('켜지 않은 기기에서는 아무것도 하지 않는다', async () => {
    store.clear()
    await turnOffPush()
    expect(remove).not.toHaveBeenCalled()
  })
})
