import { cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, vi } from 'vitest'
import App from '../App'
import AppProviders from '../providers/AppProviders'
import { useAuthStore } from '../stores/authStore'
import responses from './responses.json'

/** 화면을 실제처럼 열어 보는 테스트의 준비. 서버 답은 백엔드의 시연 데이터(infra/local-demo.mjs)를 받아 둔 responses.json을 쓴다. */
const NOW = new Date('2026-12-28T12:00:00+09:00')
type Reply = { status: number; code: string; message: string }
type Answer = object | null | ((body: unknown) => object | null | Reply)

let answers: Record<string, Answer> = {}
export const sent: { call: string; body: unknown }[] = []

export const refuse = (status: number, code: string, message: string): Reply => ({ status, code, message })
const isReply = (v: unknown): v is Reply => !!v && typeof v === 'object' && 'status' in v && 'code' in v && 'message' in v

/** `GET /pets`처럼 적은 요청의 답을 바꾼다. 물음표 뒤는 빼고 적어도 된다. */
export const answer = (more: Record<string, Answer>) => Object.assign(answers, more)

function respond(url: string, init: RequestInit = {}) {
  const path = url.replace('/api/v1', '')
  if (path === '/stream/events') return new Promise<Response>(() => {}) // 연결 중인 채로 둔다
  const method = init.method ?? 'GET'
  const body = typeof init.body === 'string' ? JSON.parse(init.body) : undefined
  if (method !== 'GET') sent.push({ call: `${method} ${path}`, body })
  const bare = path.split('?')[0]
  const saved = responses as Record<string, unknown>
  let value: unknown = answers[`${method} ${path}`] ?? answers[`${method} ${bare}`]
  if (typeof value === 'function') value = value(body)
  if (value === undefined && method === 'GET') value = saved[path] ?? Object.entries(saved).find(([k]) => k.split('?')[0] === bare)?.[1]
  if (value === undefined) value = method === 'GET' ? refuse(404, 'NOT_FOUND', `준비하지 않은 요청: ${path}`) : null
  const failed = isReply(value)
  return Promise.resolve(new Response(JSON.stringify(failed ? { ...(value as Reply), data: null } : { code: 'SUCCESS', message: '성공', data: value }), { status: failed ? (value as Reply).status : 200 }))
}

export function setupApp() {
  beforeEach(() => {
    answers = {}
    sent.length = 0
    vi.useFakeTimers({ toFake: ['Date'], now: NOW })
    vi.stubGlobal('fetch', vi.fn(respond))
    // jsdom에 없는 브라우저 기능
    HTMLDialogElement.prototype.showModal = function () { this.open = true }
    HTMLDialogElement.prototype.close = function () { this.open = false }
    Element.prototype.scrollTo = () => {}
    Element.prototype.scrollIntoView = () => {}
  })
  afterEach(() => {
    cleanup()
    useAuthStore.getState().clear()
    sessionStorage.clear()
    vi.unstubAllGlobals()
    vi.restoreAllMocks()
    vi.useRealTimers()
  })
}

export function open(path: string, { guest = false } = {}) {
  if (!guest) useAuthStore.getState().setTokens({ accessToken: 'a', refreshToken: 'r', expiresIn: 900 })
  window.history.replaceState(null, '', path)
  render(<AppProviders><App /></AppProviders>)
  return userEvent.setup()
}

export const title = (name: string | RegExp) => screen.findByRole('heading', { name }, { timeout: 5_000 })
