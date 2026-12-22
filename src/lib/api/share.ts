import type {
  CreatedReport,
  CreateLinkRequest,
  CreateReportRequest,
  IssuedLink,
  PeriodReport,
  ReportItem,
  SharedView,
  ShareLink,
} from '../../types/share'
import { api, publicApi } from './client'

const post = <T>(path: string, body: unknown) =>
  api<T>(path, { method: 'POST', body: JSON.stringify(body) })

export const createPeriodReport = (petId: number, r: CreateReportRequest) =>
  post<CreatedReport>(`/pets/${petId}/reports`, r)
export const listPeriodReports = async (petId: number) =>
  (await api<{ items: ReportItem[] }>(`/pets/${petId}/reports?size=100`)).items
export const getPeriodReport = (id: number) => api<PeriodReport>(`/reports/${id}`)
export const createLink = (reportId: number, r: CreateLinkRequest) =>
  post<IssuedLink>(`/reports/${reportId}/share-links`, r)
export const listLinks = (reportId: number) => api<ShareLink[]>(`/reports/${reportId}/share-links`)
export const revokeLink = (linkId: number) => api<null>(`/share-links/${linkId}`, { method: 'DELETE' })

export const viewShared = (token: string) => publicApi<SharedView>(`/share/${encodeURIComponent(token)}`)
