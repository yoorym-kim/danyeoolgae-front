import { API_BASE_URL } from '../../constants'
import { savedRefreshToken, useAuthStore } from '../../stores/authStore'
import type { ApiResponse } from '../../types/api'
import type { Tokens } from '../../types/auth'

export class ApiError extends Error {
  readonly status: number
  readonly code: string

  constructor(status: number, code: string, message: string) {
    super(message)
    this.status = status
    this.code = code
  }
}

async function send<T>(path: string, init: RequestInit, token: string | null): Promise<T> {
  const res = await fetch(`${API_BASE_URL}${path}`, {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...init.headers,
    },
  })
  const body = (await res.json().catch(() => null)) as ApiResponse<T> | null
  if (!res.ok || !body) {
    throw new ApiError(res.status, body?.code ?? 'UNKNOWN', body?.message ?? '요청에 실패했습니다')
  }
  return body.data
}

/** 로그인 없이 여는 화면용. 토큰·쿠키를 보내지 않고, 재발급도 하지 않으며, 응답을 캐시에 남기지 않는다. */
export const publicApi = <T>(path: string) => send<T>(path, { credentials: 'omit', cache: 'no-store' }, null)

// 동시에 여러 요청이 401을 받아도 리프레시는 한 번만 보낸다(토큰이 회전되므로 중요).
let refreshing: Promise<boolean> | null = null

/** 탭마다 따로 재발급하면 이미 바꾼 토큰을 다시 보내게 되고, 서버는 이를 도용으로 보고 모든 기기를 로그아웃한다. 그래서 탭끼리 차례를 기다린다. */
const inTurn = (work: () => Promise<boolean>): Promise<boolean> =>
  navigator.locks ? navigator.locks.request('dyg.refresh', work) : work()

async function refresh(): Promise<boolean> {
  const { setTokens, clear } = useAuthStore.getState()
  const refreshToken = savedRefreshToken() // 다른 탭이 먼저 바꿨을 수 있어 저장된 값을 쓴다
  if (!refreshToken) {
    clear()
    return false
  }
  try {
    const t = await send<Tokens>('/auth/refresh', { method: 'POST', body: JSON.stringify({ refreshToken }) }, null)
    setTokens(t)
    return true
  } catch (e) {
    // 연결이 끊겼거나 서버가 재시작하는 중이면 로그인은 유지한다
    if (e instanceof ApiError && e.status === 401) clear()
    return false
  }
}

const REFRESH_AHEAD_MS = 30_000

/** 만료가 가까우면 먼저 재발급한다. 오래 열어 둔 화면이 15분마다 401을 받고 다시 보내지 않게 한다. */
export async function freshAccessToken() {
  const { accessToken, expiresAt } = useAuthStore.getState()
  if (accessToken && Date.now() > expiresAt - REFRESH_AHEAD_MS) await restoreSession()
  return useAuthStore.getState().accessToken
}

export async function api<T>(path: string, init: RequestInit = {}): Promise<T> {
  const token = path.startsWith('/auth/') ? useAuthStore.getState().accessToken : await freshAccessToken()
  try {
    return await send<T>(path, init, token)
  } catch (e) {
    if (!(e instanceof ApiError) || e.status !== 401 || path.startsWith('/auth/')) throw e
    refreshing ??= inTurn(refresh).finally(() => (refreshing = null))
    if (!(await refreshing)) throw e
    return send<T>(path, init, useAuthStore.getState().accessToken)
  }
}

/** 저장된 리프레시 토큰으로 액세스 토큰을 새로 받는다. 앱을 시작할 때와 만료가 가까울 때 쓴다. */
export function restoreSession(): Promise<boolean> {
  refreshing ??= inTurn(refresh).finally(() => (refreshing = null))
  return refreshing
}
