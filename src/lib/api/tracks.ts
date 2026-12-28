import type { Track, TrackEvent, TrackPet } from '../../types/track'
import { api } from './client'

export const getTracks = (sessionId: number) => api<Track[]>(`/sessions/${sessionId}/tracks`)
export const assignTracks = (sessionId: number, assignments: TrackPet[]) =>
  api<Track[]>(`/sessions/${sessionId}/tracks/pets`, { method: 'PUT', body: JSON.stringify({ assignments }) })
export const getTrackEvents = (sessionId: number) => api<TrackEvent[]>(`/sessions/${sessionId}/events?type=STATE`)
