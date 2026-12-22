import { API_BASE_URL } from '../../constants'
import { useAuthStore } from '../../stores/authStore'
import type { ApiResponse } from '../../types/api'

export class ApiError extends Error {
  readonly status: number
  readonly code: string

  constructor(status: number, code: string, message: string) {
    super(message)
    this.status = status
    this.code = code
  }
}

export async function api<T>(path: string, init: RequestInit = {}): Promise<T> {
  const token = useAuthStore.getState().accessToken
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
