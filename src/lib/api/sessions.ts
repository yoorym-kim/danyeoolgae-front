import type { Narrative, Report, SessionEvidence, SessionPage, Summary } from '../../types/report'
import type { CreatedSession, CreateSessionRequest, SessionDetail } from '../../types/upload'
import { api } from './client'

export const createSession = (r: CreateSessionRequest) =>
  api<CreatedSession>('/sessions', { method: 'POST', body: JSON.stringify(r) })
export const getSession = (id: number) => api<SessionDetail>(`/sessions/${id}`)
export const listSessions = (page: number, petId?: number) =>
  api<SessionPage>(`/sessions?page=${page}&size=20${petId === undefined ? '' : `&petId=${petId}`}`)
export const reanalyzeSession = (id: number) => api<CreatedSession>(`/sessions/${id}/reanalyze`, { method: 'POST' })
const forPet = (petId?: number) => (petId === undefined ? '' : `?petId=${petId}`)
export const getReport = (id: number, petId?: number) => api<Report>(`/sessions/${id}/report${forPet(petId)}`)
export const getSummary = (id: number, petId?: number) => api<Summary>(`/sessions/${id}/summary${forPet(petId)}`)
export const getEvidence = (id: number, petId?: number) => api<SessionEvidence>(`/sessions/${id}/evidence${forPet(petId)}`)
export const getNarrative = (id: number, petId?: number) => api<Narrative>(`/sessions/${id}/narrative${forPet(petId)}`)
export const createNarrative = (id: number, petId?: number) =>
  api<Narrative>(`/sessions/${id}/narrative${forPet(petId)}`, { method: 'POST' })
