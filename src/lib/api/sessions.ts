import type { Report, SessionPage, Summary } from '../../types/report'
import type { CreatedSession, CreateSessionRequest, SessionDetail } from '../../types/upload'
import { api } from './client'

export const createSession = (r: CreateSessionRequest) =>
  api<CreatedSession>('/sessions', { method: 'POST', body: JSON.stringify(r) })
export const getSession = (id: number) => api<SessionDetail>(`/sessions/${id}`)
export const listSessions = (page: number) => api<SessionPage>(`/sessions?page=${page}&size=20`)
export const getReport = (id: number) => api<Report>(`/sessions/${id}/report`)
export const getSummary = (id: number) => api<Summary>(`/sessions/${id}/summary`)
