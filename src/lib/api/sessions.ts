import type { Narrative, Report, SessionEvidence, SessionPage, Summary } from '../../types/report'
import type { ChangedStart, CreatedSession, CreateSessionRequest, SessionDetail } from '../../types/upload'
import { api } from './client'

export const createSession = (r: CreateSessionRequest) =>
  api<CreatedSession>('/sessions', { method: 'POST', body: JSON.stringify(r) })
export const getSession = (id: number) => api<SessionDetail>(`/sessions/${id}`)
export interface SessionFilter {
  petId?: number
  /** 외출 시작일(한국 날짜). 두 날 모두 들어간다 */
  from?: string
  to?: string
  /** 외출 시간(분). 두 값 모두 들어간다 */
  minMinutes?: number
  maxMinutes?: number
}
export const listSessions = (page: number, { petId, from, to, minMinutes, maxMinutes }: SessionFilter = {}) => {
  const query = new URLSearchParams({ page: String(page), size: '20' })
  if (petId !== undefined) query.set('petId', String(petId))
  if (from) query.set('from', from)
  if (to) query.set('to', to)
  if (minMinutes !== undefined) query.set('minMinutes', String(minMinutes))
  if (maxMinutes !== undefined) query.set('maxMinutes', String(maxMinutes))
  return api<SessionPage>(`/sessions?${query}`)
}
export const changeStart = (id: number, startedAt: string) =>
  api<ChangedStart>(`/sessions/${id}`, { method: 'PATCH', body: JSON.stringify({ startedAt }) })
export const reanalyzeSession = (id: number) => api<CreatedSession>(`/sessions/${id}/reanalyze`, { method: 'POST' })
const forPet = (petId?: number) => (petId === undefined ? '' : `?petId=${petId}`)
export const getReport = (id: number, petId?: number) => api<Report>(`/sessions/${id}/report${forPet(petId)}`)
export const getSummary = (id: number, petId?: number) => api<Summary>(`/sessions/${id}/summary${forPet(petId)}`)
export const getEvidence = (id: number, petId?: number) => api<SessionEvidence>(`/sessions/${id}/evidence${forPet(petId)}`)
export const getNarrative = (id: number, petId?: number) => api<Narrative>(`/sessions/${id}/narrative${forPet(petId)}`)
export const createNarrative = (id: number, petId?: number) =>
  api<Narrative>(`/sessions/${id}/narrative${forPet(petId)}`, { method: 'POST' })
