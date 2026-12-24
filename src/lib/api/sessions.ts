import type { ChatReply, ChatTurn, Correction, CorrectionResult, Corrections } from '../../types/correction'
import type { Narrative, Report, SessionEvidence, SessionPage, SessionScenes, Summary } from '../../types/report'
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
  sort?: SessionSort
}
export type SessionSort = 'LATEST' | 'OLDEST' | 'ANXIETY_HIGH' | 'ANXIETY_LOW'
export const listSessions = (page: number, { petId, from, to, minMinutes, maxMinutes, sort }: SessionFilter = {}) => {
  const query = new URLSearchParams({ page: String(page), size: '20' })
  if (petId !== undefined) query.set('petId', String(petId))
  if (from) query.set('from', from)
  if (to) query.set('to', to)
  if (minMinutes !== undefined) query.set('minMinutes', String(minMinutes))
  if (maxMinutes !== undefined) query.set('maxMinutes', String(maxMinutes))
  if (sort) query.set('sort', sort)
  return api<SessionPage>(`/sessions?${query}`)
}
export const changeStart = (id: number, startedAt: string) =>
  api<ChangedStart>(`/sessions/${id}`, { method: 'PATCH', body: JSON.stringify({ startedAt }) })
export const reanalyzeSession = (id: number) => api<CreatedSession>(`/sessions/${id}/reanalyze`, { method: 'POST' })
export const recordView = (id: number) =>
  api<null>('/view-logs', { method: 'POST', body: JSON.stringify({ targetType: 'SESSION', targetId: id }) })
const forPet = (petId?: number) => (petId === undefined ? '' : `?petId=${petId}`)
export const getReport = (id: number, petId?: number) => api<Report>(`/sessions/${id}/report${forPet(petId)}`)
export const getSummary = (id: number, petId?: number) => api<Summary>(`/sessions/${id}/summary${forPet(petId)}`)
export const getScenes = (id: number, petId?: number) => api<SessionScenes>(`/sessions/${id}/scenes${forPet(petId)}`)
export const getEvidence = (id: number, petId?: number) => api<SessionEvidence>(`/sessions/${id}/evidence${forPet(petId)}`)
export const getNarrative = (id: number, petId?: number) => api<Narrative>(`/sessions/${id}/narrative${forPet(petId)}`)
export const createNarrative = (id: number, petId?: number) =>
  api<Narrative>(`/sessions/${id}/narrative${forPet(petId)}`, { method: 'POST' })
export const getCorrections = (id: number, petId?: number) => api<Corrections>(`/sessions/${id}/corrections${forPet(petId)}`)
/** 고친 구간 전체를 바꾼다. 비우면 원래 분석 결과로 돌아간다. */
export const putCorrections = (id: number, items: Correction[], petId?: number) =>
  api<CorrectionResult>(`/sessions/${id}/corrections${forPet(petId)}`, { method: 'PUT', body: JSON.stringify({ items }) })
export const sendChat = (id: number, r: { message: string; history: ChatTurn[] }, petId?: number) =>
  api<ChatReply>(`/sessions/${id}/chat${forPet(petId)}`, { method: 'POST', body: JSON.stringify(r) })
