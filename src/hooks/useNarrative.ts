import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { createNarrative, getNarrative } from '../lib/api/sessions'

const key = (sessionId: number, petId?: number) => ['narrative', sessionId, petId]

export const useNarrative = (sessionId: number, petId?: number) =>
  useQuery({ queryKey: key(sessionId, petId), queryFn: () => getNarrative(sessionId, petId) })

export function useCreateNarrative(sessionId: number, petId?: number) {
  const client = useQueryClient()
  return useMutation({
    mutationFn: () => createNarrative(sessionId, petId),
    onSuccess: (data) => client.setQueryData(key(sessionId, petId), data),
  })
}
