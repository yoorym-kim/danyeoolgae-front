import { describe, expect, it } from 'vitest'
import { kakaoAuthorizeUrl, takeKakaoCode } from './kakao'

const storage = (value: string | null) => ({ getItem: () => value, removeItem: () => { value = null } })

describe('카카오 로그인', () => {
  it('돌아올 주소를 인코딩해 보낸다', () => {
    const url = new URL(kakaoAuthorizeUrl('id', 'https://a.app/login/kakao', 's1'))
    expect(Object.fromEntries(url.searchParams)).toEqual({ response_type: 'code', client_id: 'id', redirect_uri: 'https://a.app/login/kakao', state: 's1' })
    expect(url.search).toContain('https%3A%2F%2Fa.app%2Flogin%2Fkakao')
  })

  it('내가 시작한 로그인의 코드만 한 번 쓴다', () => {
    const saved = storage('s1')
    expect(takeKakaoCode('?code=c&state=s1', saved)).toBe('c')
    expect(takeKakaoCode('?code=c&state=s1', saved)).toBeNull()
    expect(takeKakaoCode('?code=c&state=other', storage('s1'))).toBeNull()
    expect(takeKakaoCode('?code=c', storage(null))).toBeNull()
    expect(takeKakaoCode('?error=access_denied&state=s1', storage('s1'))).toBeNull()
  })
})
