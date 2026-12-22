import { create } from 'zustand'

const REFRESH_KEY = 'dyg.refreshToken'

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
  refreshToken: localStorage.getItem(REFRESH_KEY),
  setTokens: ({ accessToken, refreshToken }) => {
    localStorage.setItem(REFRESH_KEY, refreshToken)
    set({ accessToken, refreshToken })
  },
  clear: () => {
    localStorage.removeItem(REFRESH_KEY)
    set({ accessToken: null, refreshToken: null })
  },
}))
