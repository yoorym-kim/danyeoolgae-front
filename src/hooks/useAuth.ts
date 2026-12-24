import { useMutation } from '@tanstack/react-query'
import { changePassword, withdraw } from '../lib/api/users'
import { login, logout, signup } from '../lib/api/auth'
import { turnOffPush } from '../utils/push'
import { savedRefreshToken, useAuthStore } from '../stores/authStore'
import type { SignupRequest } from '../types/auth'

export function useLogin() {
  const setTokens = useAuthStore((s) => s.setTokens)
  return useMutation({ mutationFn: login, onSuccess: setTokens })
}

/** 가입 후 같은 정보로 바로 로그인한다. */
export function useSignup() {
  const setTokens = useAuthStore((s) => s.setTokens)
  return useMutation({
    mutationFn: async (r: SignupRequest) => {
      await signup(r)
      return login({ email: r.email, password: r.password })
    },
    onSuccess: setTokens,
  })
}

export function useChangePassword() {
  const setTokens = useAuthStore((s) => s.setTokens)
  return useMutation({ mutationFn: changePassword, onSuccess: setTokens })
}

export function useLogout() {
  const { clear } = useAuthStore.getState()
  return useMutation({
    mutationFn: async () => {
      // 다음 사람에게 알림이 가지 않게 이 기기의 푸시부터 끈다. 실패해도 로그아웃은 한다.
      await turnOffPush().catch(() => undefined)
      const refreshToken = savedRefreshToken()
      if (refreshToken) await logout(refreshToken).catch(() => undefined)
    },
    onSettled: clear,
  })
}

/** 탈퇴하면 서버가 토큰을 모두 폐기하므로 로컬에서도 바로 비운다. 로그인 화면으로는 ProtectedRoute가 보낸다. */
export function useWithdraw() {
  const clear = useAuthStore((s) => s.clear)
  return useMutation({
    mutationFn: withdraw,
    onSuccess: () => {
      void turnOffPush().catch(() => undefined)
      clear()
    },
  })
}
