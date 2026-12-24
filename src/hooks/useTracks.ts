import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { assignTracks, getTracks } from '../lib/api/tracks'
import type { SessionPage } from '../types/report'
import type { TrackPet } from '../types/track'

export const useTracks = (sessionId: number) =>
  useQuery({ queryKey: ['tracks', sessionId], queryFn: () => getTracks(sessionId), gcTime: 0 })

// 지정하면 아이별 점수가 새로 계산되므로 점수를 담은 조회를 모두 다시 받는다.
const AFFECTED = ['session', 'sessions', 'report', 'summary', 'evidence', 'sessionScenes', 'progress', 'notifications', 'periodReport', 'periodClips', 'periodReports', 'suggestion']

export function useAssignTracks(sessionId: number) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (assignments: TrackPet[]) => assignTracks(sessionId, assignments),
    onSuccess: () => {
      // 이전 지정의 리포트는 잠깐이라도 보이지 않게 지운다.
      qc.removeQueries({ queryKey: ['report', sessionId] })
      qc.removeQueries({ queryKey: ['summary', sessionId] })
      qc.removeQueries({ queryKey: ['narrative', sessionId] })
      // 목록으로 바로 돌아가도 새 목록이 올 때까지 '아이 지정 필요'가 남아 보이지 않게 한다.
      qc.setQueriesData<SessionPage>({ queryKey: ['sessions'] }, (page) => page && { ...page, items: page.items.map((s) => (s.sessionId === sessionId ? { ...s, needsAssignment: false } : s)) })
      return Promise.all(AFFECTED.map((key) => qc.invalidateQueries({ queryKey: [key] })))
    },
  })
}
