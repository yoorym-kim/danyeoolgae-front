import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { getMe, sendFeedback, updateMe } from '../lib/api/users'

export const ME_KEY = ['me'] as const

export const useMe = () => useQuery({ queryKey: ME_KEY, queryFn: getMe, staleTime: Infinity })

export const useSendFeedback = () => useMutation({ mutationFn: sendFeedback })

export function useUpdateMe() {
  const qc = useQueryClient()
  return useMutation({ mutationFn: updateMe, onSuccess: (me) => qc.setQueryData(ME_KEY, me) })
}
