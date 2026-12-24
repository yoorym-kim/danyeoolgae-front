import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { assignTracks, getTracks } from '../lib/api/tracks'
import type { TrackPet } from '../types/track'

export const useTracks = (sessionId: number) =>
  useQuery({ queryKey: ['tracks', sessionId], queryFn: () => getTracks(sessionId), gcTime: 0 })

// 지정하면 아이별 점수가 새로 계산되므로 점수를 담은 조회를 모두 다시 받는다.
const AFFECTED = ['session', 'sessions', 'report', 'summary', 'evidence', 'progress', 'notifications', 'periodReport', 'periodReports', 'suggestion']

export function useAssignTracks(sessionId: number) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (assignments: TrackPet[]) => assignTracks(sessionId, assignments),
    onSuccess: () => {
      // 이전 지정의 리포트는 잠깐이라도 보이지 않게 지운다.
      qc.removeQueries({ queryKey: ['report', sessionId] })
      qc.removeQueries({ queryKey: ['summary', sessionId] })
      qc.removeQueries({ queryKey: ['narrative', sessionId] })
      return Promise.all(AFFECTED.map((key) => qc.invalidateQueries({ queryKey: [key] })))
    },
  })
}
