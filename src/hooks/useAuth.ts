import { useMutation } from '@tanstack/react-query'
import { login, logout, signup } from '../lib/api/auth'
import { useAuthStore } from '../stores/authStore'

export function useLogin() {
  const setTokens = useAuthStore((s) => s.setTokens)
  return useMutation({ mutationFn: login, onSuccess: setTokens })
}

/** 가입 후 같은 정보로 바로 로그인한다. */
export function useSignup() {
  const setTokens = useAuthStore((s) => s.setTokens)
  return useMutation({
    mutationFn: async (r: { email: string; password: string; nickname: string }) => {
      await signup(r)
      return login({ email: r.email, password: r.password })
    },
    onSuccess: setTokens,
  })
}

export function useLogout() {
  const { refreshToken, clear } = useAuthStore.getState()
  return useMutation({
    mutationFn: async () => {
      if (refreshToken) await logout(refreshToken).catch(() => undefined)
    },
    onSettled: clear,
  })
}
