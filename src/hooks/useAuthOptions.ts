import { useMutation, useQuery } from '@tanstack/react-query'
import { getAuthOptions, kakaoLogin, sendEmailCode } from '../lib/api/auth'
import { useAuthStore } from '../stores/authStore'

/** 서버에 켜 둔 로그인 방법. 받지 못하면 이메일과 비밀번호만 보여 준다. */
export const useAuthOptions = () => useQuery({ queryKey: ['authOptions'], queryFn: getAuthOptions, staleTime: Infinity, retry: 1 })

export const useSendEmailCode = () => useMutation({ mutationFn: sendEmailCode })

/** 코드가 없으면(취소했거나 내가 시작한 로그인이 아니면) 서버에 보내지 않고 실패로 알린다. */
export function useKakaoLogin() {
  const setTokens = useAuthStore((s) => s.setTokens)
  return useMutation({
    mutationFn: async (code: string | null) => {
      if (!code) throw new Error('카카오 로그인을 마치지 못했어요.')
      return kakaoLogin(code)
    },
    onSuccess: setTokens,
  })
}
