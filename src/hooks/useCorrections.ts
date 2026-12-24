import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { getCorrections, putCorrections, sendChat } from '../lib/api/sessions'
import type { ChatTurn, Correction, Corrections } from '../types/correction'

const key = (sessionId: number, petId?: number) => ['corrections', sessionId, petId]

export const useCorrections = (sessionId: number, petId?: number) =>
  useQuery({ queryKey: key(sessionId, petId), queryFn: () => getCorrections(sessionId, petId) })

/** 고친 구간을 저장한다. 뒤 외출의 점수와 추세까지 바뀌므로 받아 둔 값을 모두 다시 받는다. */
export function useSaveCorrections(sessionId: number, petId?: number) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (items: Correction[]) => putCorrections(sessionId, items, petId),
    onSuccess: ({ items }) => {
      qc.setQueryData<Corrections>(key(sessionId, petId), (old) => old && { ...old, items })
      void qc.invalidateQueries()
    },
  })
}

export const useChat = (sessionId: number, petId?: number) =>
  useMutation({ mutationFn: (r: { message: string; history: ChatTurn[] }) => sendChat(sessionId, r, petId) })
