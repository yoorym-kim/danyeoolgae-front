import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { assignTracks, getTrackEvents, getTracks } from '../lib/api/tracks'
import { loadCoats } from '../lib/coats'
import type { SessionPage } from '../types/report'
import type { Track, TrackPet } from '../types/track'

export const useTracks = (sessionId: number) =>
  useQuery({ queryKey: ['tracks', sessionId], queryFn: () => getTracks(sessionId), gcTime: 0 })

/** 나머지 개체를 자동으로 나누는 데 쓰는 털색과 보인 시간. 받지 못하면 있는 것만으로 나눈다. */
export const useTrackHints = (sessionId: number, tracks: Track[]) =>
  useQuery({
    queryKey: ['trackHints', sessionId],
    queryFn: async () => {
      const [coats, events] = await Promise.all([loadCoats(tracks), getTrackEvents(sessionId).catch(() => [])])
      return { coats, events }
    },
    gcTime: 0,
    staleTime: Infinity,
  })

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
