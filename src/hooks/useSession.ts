import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useRef } from 'react'
import { changeStart, getEvidence, getReport, getScenes, getSession, getSummary, listSessions, recordView, reanalyzeSession, type SessionFilter } from '../lib/api/sessions'
import { useLiveStore } from '../stores/liveStore'
import { inProgress } from '../utils/report'

const POLL_MS = 3000
const LIST_POLL_MS = 10_000
/** 서버가 바뀔 때 알려 주고 있으면 혹시 놓친 것만 확인한다. */
const LIVE_POLL_MS = 60_000

/** 분석이 끝나거나 실패할 때까지 상태를 주기적으로 확인한다. */
export function useSessionStatus(sessionId: number | null) {
  const live = useLiveStore((s) => s.connected)
  return useQuery({
    queryKey: ['session', sessionId],
    queryFn: () => getSession(sessionId!),
    enabled: sessionId !== null,
    refetchInterval: (query) => {
      // 처음부터 불러오지 못한 세션(없는 번호 등)은 반복해서 묻지 않는다.
      if (!query.state.data && query.state.error) return false
      const status = query.state.data?.status
      if (status === 'ANALYZED' || status === 'FAILED') return false
      if (live) return LIVE_POLL_MS
      return status === 'ENDED' ? LIST_POLL_MS : POLL_MS // 순서를 기다리는 동안은 천천히 확인한다
    },
  })
}

/** 올려 둔 영상을 다시 분석한다. 이전 결과는 새 결과로 바뀌므로 받아 둔 리포트를 버린다. */
export function useReanalyze(sessionId: number) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: () => reanalyzeSession(sessionId),
    onSuccess: async () => {
      await qc.invalidateQueries({ queryKey: ['session', sessionId] })
      ;['report', 'summary', 'evidence', 'sessionScenes', 'narrative', 'tracks'].forEach((name) => qc.removeQueries({ queryKey: [name, sessionId] }))
      void qc.invalidateQueries({ queryKey: ['sessions'] })
    },
  })
}

/** 외출 시작 시각을 고친다. 순서가 바뀌면 서버가 여러 기록의 점수를 다시 매기므로 받아 둔 값을 모두 다시 받는다. */
export function useChangeStart(sessionId: number) {
  const qc = useQueryClient()
  return useMutation({ mutationFn: (startedAt: string) => changeStart(sessionId, startedAt), onSuccess: () => qc.invalidateQueries() })
}

/** 분석 중인 기록이 있으면 끝날 때까지 목록도 다시 받는다. */
export function useSessions(page: number, filter: SessionFilter = {}) {
  const live = useLiveStore((s) => s.connected)
  return useQuery({
    queryKey: ['sessions', page, filter],
    queryFn: () => listSessions(page, filter),
    placeholderData: keepPreviousData,
    refetchInterval: (query) => (query.state.data?.items.some((s) => inProgress(s.status)) ? (live ? LIVE_POLL_MS : LIST_POLL_MS) : false),
  })
}

export const useReport = (sessionId: number, enabled: boolean, petId?: number) =>
  useQuery({ queryKey: ['report', sessionId, petId], queryFn: () => getReport(sessionId, petId), enabled })

export const useSummary = (sessionId: number, enabled: boolean, petId?: number) =>
  useQuery({ queryKey: ['summary', sessionId, petId], queryFn: () => getSummary(sessionId, petId), enabled })

/** 영상 주소는 1시간 뒤 만료되므로 오래 둔 화면에서는 다시 받는다. */
export const useEvidence = (sessionId: number, enabled: boolean, petId?: number) =>
  useQuery({
    queryKey: ['evidence', sessionId, petId],
    queryFn: () => getEvidence(sessionId, petId),
    enabled,
    staleTime: 50 * 60 * 1000,
    refetchInterval: 50 * 60 * 1000,
  })

export const useSessionScenes = (sessionId: number, petId?: number) =>
  useQuery({
    queryKey: ['sessionScenes', sessionId, petId],
    queryFn: () => getScenes(sessionId, petId),
    staleTime: 50 * 60 * 1000,
    refetchInterval: 50 * 60 * 1000,
  })

/** 영상을 재생하면 열람 기록을 남긴다. 부가 정보라 실패해도 알리지 않고, 화면을 여는 동안 한 번만 보낸다. */
export function useRecordView(sessionId: number) {
  const qc = useQueryClient()
  const logged = useRef(false)
  return () => {
    if (logged.current) return
    logged.current = true
    recordView(sessionId).then(() => qc.invalidateQueries({ queryKey: ['views'] }), () => { logged.current = false })
  }
}
