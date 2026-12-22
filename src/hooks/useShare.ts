import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import * as share from '../lib/api/share'
import type { CreateLinkRequest, CreateReportRequest } from '../types/share'

export const usePeriodReports = (petId: number, page: number, size: number) =>
  useQuery({
    queryKey: ['periodReports', petId, page, size],
    queryFn: () => share.listPeriodReports(petId, page, size),
    placeholderData: keepPreviousData,
  })

export const usePeriodReport = (id: number) =>
  useQuery({ queryKey: ['periodReport', id], queryFn: () => share.getPeriodReport(id) })

export function useCreatePeriodReport(petId: number) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (r: CreateReportRequest) => share.createPeriodReport(petId, r),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['periodReports', petId] }),
  })
}

export const useLinks = (reportId: number) =>
  useQuery({ queryKey: ['links', reportId], queryFn: () => share.listLinks(reportId) })

export function useCreateLink(reportId: number) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (r: CreateLinkRequest) => share.createLink(reportId, r),
    // 발급한 주소는 화면을 벗어나면 메모리에도 남기지 않는다.
    gcTime: 0,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['links', reportId] }),
  })
}

export function useRevokeLink(reportId: number) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: share.revokeLink,
    onSettled: () => qc.invalidateQueries({ queryKey: ['links', reportId] }),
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
