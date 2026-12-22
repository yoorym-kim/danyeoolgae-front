import { useQuery } from '@tanstack/react-query'
import { getSession } from '../lib/api/sessions'

const POLL_MS = 3000

/** 분석이 끝나거나 실패할 때까지 상태를 주기적으로 확인한다. */
export const useSessionStatus = (sessionId: number | null) =>
  useQuery({
    queryKey: ['session', sessionId],
    queryFn: () => getSession(sessionId!),
    enabled: sessionId !== null,
    refetchInterval: (query) => {
      const status = query.state.data?.status
      return status === 'ANALYZED' || status === 'FAILED' ? false : POLL_MS
    },
  })
