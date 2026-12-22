import type { CreatePetRequest, PetSummary } from '../../types/pet'
import type { ProgressPoint, ProgressUnit } from '../../types/report'
import { api } from './client'

export const listPets = () => api<PetSummary[]>('/pets')
export const createPet = (r: CreatePetRequest) =>
  api<PetSummary>('/pets', { method: 'POST', body: JSON.stringify(r) })
export const getProgress = (petId: number, from: string, to: string, unit: ProgressUnit) =>
  api<{ points: ProgressPoint[] }>(`/pets/${petId}/progress?${new URLSearchParams({ from, to, unit })}`)
