import type {
  CreatedReport,
  CreateLinkRequest,
  CreateReportRequest,
  CreateSessionLinkRequest,
  IssuedLink,
  PeriodReport,
  PeriodSummary,
  ReportClip,
  ReportList,
  SharedView,
  ShareLink,
} from '../../types/share'
import { api, publicApi } from './client'

const post = <T>(path: string, body: unknown) =>
  api<T>(path, { method: 'POST', body: JSON.stringify(body) })

export const createPeriodReport = (petId: number, r: CreateReportRequest) =>
  post<CreatedReport>(`/pets/${petId}/reports`, r)
export const listPeriodReports = (petId: number, page: number, size: number) =>
  api<ReportList>(`/pets/${petId}/reports?page=${page}&size=${size}`)
export const getPeriodReport = (id: number) => api<PeriodReport>(`/reports/${id}`)
export const listPeriodClips = (id: number) => api<ReportClip[]>(`/reports/${id}/clips`)
export const createSummary = (reportId: number) => api<PeriodSummary>(`/reports/${reportId}/summary`, { method: 'POST' })
export const deleteSummary = (reportId: number) => api<null>(`/reports/${reportId}/summary`, { method: 'DELETE' })
export const createLink = (reportId: number, r: CreateLinkRequest) =>
  post<IssuedLink>(`/reports/${reportId}/share-links`, r)
export const listLinks = (reportId: number) => api<ShareLink[]>(`/reports/${reportId}/share-links`)
export const revokeLink = (linkId: number) => api<null>(`/share-links/${linkId}`, { method: 'DELETE' })

export const createSessionLink = (sessionId: number, r: CreateSessionLinkRequest) =>
  post<IssuedLink>(`/sessions/${sessionId}/share-links`, r)
export const listSessionLinks = (sessionId: number, petId: number) =>
  api<ShareLink[]>(`/sessions/${sessionId}/share-links?petId=${petId}`)

export const viewShared = (token: string) => publicApi<SharedView>(`/share/${encodeURIComponent(token)}`)
