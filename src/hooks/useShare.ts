import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import * as share from '../lib/api/share'
import type { CreateReportRequest, LinkTarget, PeriodReport } from '../types/share'

export const usePeriodReports = (petId: number, page: number, size: number) =>
  useQuery({
    queryKey: ['periodReports', petId, page, size],
    queryFn: () => share.listPeriodReports(petId, page, size),
    placeholderData: keepPreviousData,
  })

export const usePeriodReport = (id: number) =>
  useQuery({ queryKey: ['periodReport', id], queryFn: () => share.getPeriodReport(id) })

export const usePeriodClips = (id: number) =>
  useQuery({ queryKey: ['periodClips', id], queryFn: () => share.listPeriodClips(id) })

export function useCreatePeriodReport(petId: number) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (r: CreateReportRequest) => share.createPeriodReport(petId, r),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['periodReports', petId] }),
  })
}

/** 요약을 만들거나 지운다. 리포트의 나머지는 바뀌지 않으므로 요약만 바꿔 둔다. */
export function useSummary(reportId: number) {
  const qc = useQueryClient()
  const put = (summary: string | null) =>
    qc.setQueryData<PeriodReport>(['periodReport', reportId], (old) => old && { ...old, summary })
  const write = useMutation({ mutationFn: () => share.createSummary(reportId), onSuccess: (r) => put(r.summary) })
  const remove = useMutation({ mutationFn: () => share.deleteSummary(reportId), onSuccess: () => put(null) })
  return { write, remove }
}

export const useLinks = (target: LinkTarget) =>
  useQuery({
    queryKey: ['links', target],
    queryFn: () => ('reportId' in target ? share.listLinks(target.reportId) : share.listSessionLinks(target.sessionId, target.petId)),
  })

export function useCreateLink(target: LinkTarget) {
  const qc = useQueryClient()
  return useMutation({
    /** clipSessionIds는 사진을 함께 보여 줄 외출. 외출 하나의 리포트에는 사진을 넣지 않는다. */
    mutationFn: ({ expiresInDays, clipSessionIds }: { expiresInDays: number; clipSessionIds: number[] }) =>
      'reportId' in target
        ? share.createLink(target.reportId, clipSessionIds.length ? { expiresInDays, scope: 'SUMMARY_WITH_CLIPS', clipSessionIds } : { expiresInDays, scope: 'SUMMARY' })
        : share.createSessionLink(target.sessionId, { petId: target.petId, expiresInDays }),
    // 발급한 주소는 화면을 벗어나면 메모리에도 남기지 않는다.
    gcTime: 0,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['links', target] }),
  })
}

export function useRevokeLink(target: LinkTarget) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: share.revokeLink,
    onSettled: () => qc.invalidateQueries({ queryKey: ['links', target] }),
  })
}

/** 열 때마다 접근 횟수가 올라가므로 한 번만 부른다. 결과는 화면을 벗어나면 버린다. */
export const useSharedView = (token: string) =>
  useQuery({
    queryKey: ['shared', token],
    queryFn: () => share.viewShared(token),
    staleTime: Infinity,
    gcTime: 0,
    retry: false,
    refetchOnReconnect: false,
  })
