const STATE_KEY = 'dyg.kakaoState'

export const kakaoAuthorizeUrl = (clientId: string, redirectUri: string, state: string) =>
  `https://kauth.kakao.com/oauth/authorize?${new URLSearchParams({ response_type: 'code', client_id: clientId, redirect_uri: redirectUri, state })}`

/** 내가 시작한 로그인인지 돌아왔을 때 확인할 값을 남기고 카카오로 보낸다. */
export function startKakaoLogin(clientId: string, redirectUri: string) {
  const state = crypto.randomUUID()
  sessionStorage.setItem(STATE_KEY, state)
  location.assign(kakaoAuthorizeUrl(clientId, redirectUri, state))
}

/** 카카오가 돌려보낸 주소에서 코드를 꺼낸다. 남이 보낸 주소이거나 취소했으면 null. 확인 값은 한 번만 쓴다. */
export function takeKakaoCode(search: string, storage: Pick<Storage, 'getItem' | 'removeItem'> = sessionStorage): string | null {
  const params = new URLSearchParams(search)
  const saved = storage.getItem(STATE_KEY)
  storage.removeItem(STATE_KEY)
  return saved && params.get('state') === saved ? params.get('code') : null
}
