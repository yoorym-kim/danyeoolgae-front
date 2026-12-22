import type { CreatedSession, CreateSessionRequest, SessionDetail } from '../../types/upload'
import { api } from './client'

export const createSession = (r: CreateSessionRequest) =>
  api<CreatedSession>('/sessions', { method: 'POST', body: JSON.stringify(r) })
export const getSession = (id: number) => api<SessionDetail>(`/sessions/${id}`)
