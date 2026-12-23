import { beforeEach, describe, expect, it, vi } from 'vitest'
import { useAuthStore } from '../../stores/authStore'
import { api, restoreSession } from './client'

const stored = vi.hoisted(() => {
  const stored = new Map<string, string>()
  vi.stubGlobal('localStorage', {
    getItem: (k: string) => stored.get(k) ?? null,
    setItem: (k: string, v: string) => stored.set(k, v),
    removeItem: (k: string) => stored.delete(k),
  })
  return stored
})
const KEY = 'dyg.refreshToken'
const reply = (status: number, data: unknown = null) =>
  new Response(JSON.stringify({ code: status === 200 ? 'SUCCESS' : 'X', message: '', data }), { status })
const sent = (n: number) => JSON.parse(fetchMock.mock.calls[n][1]!.body as string).refreshToken
const fetchMock = vi.fn<typeof fetch>()

beforeEach(() => {
  fetchMock.mockReset()
  vi.stubGlobal('fetch', fetchMock)
  useAuthStore.getState().setTokens({ accessToken: 'a1', refreshToken: 'r1', expiresIn: 900 })
})

describe('M002 토큰 재발급', () => {
  it('다른 탭이 먼저 바꿔 둔 토큰을 보낸다', async () => {
    stored.set(KEY, 'r2') // 다른 탭이 저장한 값. 이 탭의 메모리에는 r1이 남아 있다
    fetchMock.mockResolvedValueOnce(reply(200, { accessToken: 'a3', refreshToken: 'r3', expiresIn: 900 }))
    expect(await restoreSession()).toBe(true)
    expect(sent(0)).toBe('r2')
    expect(stored.get(KEY)).toBe('r3')
  })

  it('탭끼리 차례를 지키도록 잠금 안에서 재발급한다', async () => {
    const request = vi.fn((_name: string, work: () => Promise<boolean>) => work())
    vi.stubGlobal('navigator', { locks: { request } })
    fetchMock.mockResolvedValueOnce(reply(200, { accessToken: 'a2', refreshToken: 'r2', expiresIn: 900 }))
    await restoreSession()
    expect(request).toHaveBeenCalledOnce()
    vi.stubGlobal('navigator', {})
  })

  it('서버가 토큰을 거절하면 로그아웃한다', async () => {
    fetchMock.mockResolvedValueOnce(reply(401)).mockResolvedValueOnce(reply(401))
    await expect(api('/pets')).rejects.toMatchObject({ status: 401 })
    expect(stored.has(KEY)).toBe(false)
  })

  it('연결이 끊기거나 서버가 재시작 중이면 로그인을 유지한다', async () => {
    fetchMock.mockRejectedValueOnce(new TypeError('network')).mockResolvedValueOnce(reply(502))
    expect(await restoreSession()).toBe(false)
    expect(await restoreSession()).toBe(false)
    expect(stored.get(KEY)).toBe('r1')
  })

  it('만료가 가까우면 401을 받기 전에 먼저 재발급한다', async () => {
    useAuthStore.getState().setTokens({ accessToken: 'a1', refreshToken: 'r1', expiresIn: 10 })
    fetchMock
      .mockResolvedValueOnce(reply(200, { accessToken: 'a2', refreshToken: 'r2', expiresIn: 900 }))
      .mockResolvedValue(reply(200, []))
    await api('/pets')
    expect(fetchMock.mock.calls.map((c) => c[0])).toEqual([expect.stringContaining('/auth/refresh'), expect.stringContaining('/pets')])
    expect(fetchMock.mock.calls[1][1]!.headers).toMatchObject({ Authorization: 'Bearer a2' })
  })

  it('만료 전에 401을 받아도 재발급하고 다시 보낸다', async () => {
    fetchMock
      .mockResolvedValueOnce(reply(401))
      .mockResolvedValueOnce(reply(200, { accessToken: 'a2', refreshToken: 'r2', expiresIn: 900 }))
      .mockResolvedValueOnce(reply(200, ['ok']))
    expect(await api('/pets')).toEqual(['ok'])
  })
})
