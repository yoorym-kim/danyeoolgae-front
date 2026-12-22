import type { CreatePetRequest, PetSummary } from '../../types/pet'
import { api } from './client'

export const listPets = () => api<PetSummary[]>('/pets')
export const createPet = (r: CreatePetRequest) =>
  api<PetSummary>('/pets', { method: 'POST', body: JSON.stringify(r) })
