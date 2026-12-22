import { afterEach, describe, expect, it, vi } from 'vitest'

vi.hoisted(() => {
  vi.stubGlobal('localStorage', { getItem: () => 'refresh', setItem: () => {}, removeItem: () => {} })
})

import { useAuthStore } from '../../stores/authStore'
import { viewShared } from './share'

afterEach(() => vi.unstubAllGlobals())

describe('E002 로그인 없는 열람', () => {
  it('E002 로그인한 상태여도 인증 헤더와 쿠키 없이 한 번만 부른다', async () => {
    useAuthStore.setState({ accessToken: 'secret' })
    const fetch = vi.fn(async () => new Response(JSON.stringify({ code: 'UNAUTHORIZED', message: 'x', data: null }), { status: 401 }))
    vi.stubGlobal('fetch', fetch)

    await expect(viewShared('tok en')).rejects.toMatchObject({ status: 401 })
    expect(fetch).toHaveBeenCalledTimes(1)
    const [url, init] = fetch.mock.calls[0] as unknown as [string, RequestInit]
    expect(url).toBe('/api/v1/share/tok%20en')
    expect(JSON.stringify(init.headers)).not.toContain('Authorization')
    expect(init).toMatchObject({ credentials: 'omit', cache: 'no-store' })
  })
})
