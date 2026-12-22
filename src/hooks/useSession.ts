import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { getReport, getSession, getSummary, listSessions } from '../lib/api/sessions'

const POLL_MS = 3000

/** 분석이 끝나거나 실패할 때까지 상태를 주기적으로 확인한다. */
export const useSessionStatus = (sessionId: number | null) =>
  useQuery({
    queryKey: ['session', sessionId],
    queryFn: () => getSession(sessionId!),
    enabled: sessionId !== null,
    refetchInterval: (query) => {
      // 처음부터 불러오지 못한 세션(없는 번호 등)은 반복해서 묻지 않는다.
      if (!query.state.data && query.state.error) return false
      const status = query.state.data?.status
      return status === 'ANALYZED' || status === 'FAILED' ? false : POLL_MS
    },
  })

export const useSessions = (page: number) =>
  useQuery({ queryKey: ['sessions', page], queryFn: () => listSessions(page), placeholderData: keepPreviousData })

export const useReport = (sessionId: number, enabled: boolean, petId?: number) =>
  useQuery({ queryKey: ['report', sessionId, petId], queryFn: () => getReport(sessionId, petId), enabled })

export const useSummary = (sessionId: number, enabled: boolean, petId?: number) =>
  useQuery({ queryKey: ['summary', sessionId, petId], queryFn: () => getSummary(sessionId, petId), enabled })
