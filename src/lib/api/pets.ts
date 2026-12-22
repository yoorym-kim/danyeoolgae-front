import type { CreatePetRequest, PetDetail, PetSummary } from '../../types/pet'
import type { Progress, ProgressUnit } from '../../types/report'
import { api } from './client'

export const listPets = () => api<PetSummary[]>('/pets')
export const getPet = (petId: number) => api<PetDetail>(`/pets/${petId}`)
export const createPet = (r: CreatePetRequest) =>
  api<PetSummary>('/pets', { method: 'POST', body: JSON.stringify(r) })
export const getProgress = (petId: number, from: string, to: string, unit: ProgressUnit) =>
  api<Progress>(`/pets/${petId}/progress?${new URLSearchParams({ from, to, unit })}`)
