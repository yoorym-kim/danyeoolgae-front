import type { CreatePetRequest, OutingSuggestion, PetInsight, PetProfile, TrainingRule, TrainingRuleRequest, UpdatePetRequest } from '../../types/pet'
import type { Places, Progress, ProgressUnit, Views } from '../../types/report'
import { api } from './client'

export const listPets = (includeDeleted = false) => api<PetProfile[]>(`/pets${includeDeleted ? '?includeDeleted=true' : ''}`)
export const getPetInsights = () => api<PetInsight[]>('/pets/insights')
export const getPet = (petId: number) => api<PetProfile>(`/pets/${petId}`)
export const updatePet = (petId: number, r: UpdatePetRequest) =>
  api<PetProfile>(`/pets/${petId}`, { method: 'PATCH', body: JSON.stringify(r) })
export const createPet = (r: CreatePetRequest) =>
  api<PetProfile>('/pets', { method: 'POST', body: JSON.stringify(r) })
export const deletePet = (petId: number) => api<null>(`/pets/${petId}`, { method: 'DELETE' })
export const putPetPhoto = (petId: number, photo: Blob) =>
  api<PetProfile>(`/pets/${petId}/photo`, { method: 'PUT', body: photo, headers: { 'Content-Type': photo.type } })
export const deletePetPhoto = (petId: number) => api<unknown>(`/pets/${petId}/photo`, { method: 'DELETE' })
export const getSuggestion = (petId: number) => api<OutingSuggestion>(`/pets/${petId}/suggestion`)
export const getTrainingRule = (petId: number) => api<TrainingRule>(`/pets/${petId}/training-rule`)
export const putTrainingRule = (petId: number, r: TrainingRuleRequest) =>
  api<TrainingRule>(`/pets/${petId}/training-rule`, { method: 'PUT', body: JSON.stringify(r) })
export const getProgress = (petId: number, from: string, to: string, unit: ProgressUnit) =>
  api<Progress>(`/pets/${petId}/progress?${new URLSearchParams({ from, to, unit })}`)
export const getPlaces = (petId: number, from: string, to: string, unit: ProgressUnit) =>
  api<Places>(`/pets/${petId}/places?${new URLSearchParams({ from, to, unit })}`)
export const getViews = (petId: number, from: string, to: string, unit: ProgressUnit) =>
  api<Views>(`/pets/${petId}/views?${new URLSearchParams({ from, to, unit })}`)
