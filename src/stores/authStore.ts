import { create } from 'zustand'

const REFRESH_KEY = 'dyg.refreshToken'

export const savedRefreshToken = () => localStorage.getItem(REFRESH_KEY)

interface AuthState {
  accessToken: string | null
  refreshToken: string | null
  setTokens: (tokens: { accessToken: string; refreshToken: string }) => void
  clear: () => void
}

// 액세스 토큰은 메모리에만 둔다. 리프레시 토큰은 새로고침 후 재로그인을 피하기 위해
// localStorage에 두되, 서버가 매번 회전(재발급)하고 해시로만 저장한다.
export const useAuthStore = create<AuthState>((set) => ({
  accessToken: null,
  refreshToken: savedRefreshToken(),
  setTokens: ({ accessToken, refreshToken }) => {
    localStorage.setItem(REFRESH_KEY, refreshToken)
    set({ accessToken, refreshToken })
  },
  clear: () => {
    localStorage.removeItem(REFRESH_KEY)
    set({ accessToken: null, refreshToken: null })
  },
}))

// 다른 탭에서 로그아웃하면 이 탭도 로그아웃한다. 다른 계정으로 바꿔 로그인한 뒤 이전 계정의 화면이 남지 않게 한다.
globalThis.window?.addEventListener('storage', (e) => {
  if (e.key === REFRESH_KEY && e.newValue === null) useAuthStore.getState().clear()
})
