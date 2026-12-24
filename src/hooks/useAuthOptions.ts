import { useMutation, useQuery } from '@tanstack/react-query'
import { getAuthOptions, kakaoLogin, kakaoSignup, sendEmailCode, verifyEmailCode } from '../lib/api/auth'
import { sendPasswordCode, verifyPasswordCode } from '../lib/api/users'
import { useAuthStore } from '../stores/authStore'

/** 서버에 켜 둔 로그인 방법. 받지 못하면 이메일과 비밀번호만 보여 준다. */
export const useAuthOptions = () => useQuery({ queryKey: ['authOptions'], queryFn: getAuthOptions, staleTime: Infinity, retry: 1 })

type Purpose = 'signup' | 'password'
export const useSendEmailCode = (purpose: Purpose) => useMutation({ mutationFn: (email: string) => (purpose === 'signup' ? sendEmailCode(email) : sendPasswordCode()) })
export const useVerifyEmailCode = (purpose: Purpose) =>
  useMutation({ mutationFn: (r: { email: string; code: string }) => (purpose === 'signup' ? verifyEmailCode(r) : verifyPasswordCode(r.code)) })

/** 코드가 없으면(취소했거나 내가 시작한 로그인이 아니면) 서버에 보내지 않고 실패로 알린다. 처음 온 계정이면 가입에 쓸 signupToken만 온다. */
export function useKakaoLogin() {
  const setTokens = useAuthStore((s) => s.setTokens)
  return useMutation({
    mutationFn: async (code: string | null) => {
      if (!code) throw new Error('카카오 로그인을 마치지 못했어요.')
      return kakaoLogin(code)
    },
    onSuccess: ({ accessToken, refreshToken, expiresIn }) => {
      if (accessToken && refreshToken) setTokens({ accessToken, refreshToken, expiresIn })
    },
  })
}

export function useKakaoSignup() {
  const setTokens = useAuthStore((s) => s.setTokens)
  return useMutation({ mutationFn: kakaoSignup, onSuccess: setTokens })
}
