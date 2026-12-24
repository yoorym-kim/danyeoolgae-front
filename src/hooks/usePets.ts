import { useMutation, useQuery, useQueryClient, type QueryClient } from '@tanstack/react-query'
import { createPet, deletePet, deletePetPhoto, getPet, getPetInsights, getPlaces, getProgress, getSuggestion, getTrainingRule, getViews, listPets, putPetPhoto, putTrainingRule, updatePet } from '../lib/api/pets'
import type { CreatePetRequest, TrainingRuleRequest, UpdatePetRequest } from '../types/pet'
import type { ProgressUnit } from '../types/report'
import { ME_KEY } from './useMe'

export const PETS_KEY = ['pets'] as const

export const usePets = () => useQuery({ queryKey: PETS_KEY, queryFn: () => listPets() })

/** 지난 기록에 이름과 사진을 붙일 때 쓴다. 삭제한 아이도 들어 있다. */
export const useAllPets = () => useQuery({ queryKey: [...PETS_KEY, 'all'], queryFn: () => listPets(true) })

/** 프로필 카드에 적는 최근 외출 요약 */
export const usePetInsights = () => useQuery({ queryKey: [...PETS_KEY, 'insights'], queryFn: getPetInsights })

export const usePet = (petId: number) =>
  useQuery({ queryKey: [...PETS_KEY, petId], queryFn: () => getPet(petId) })

/** 사진을 어떻게 할지. undefined는 그대로 두고, null은 지운다. */
export type PhotoChange = Blob | null | undefined

/** 정보는 이미 저장됐으므로 사진만 실패해도 전체를 실패로 돌리지 않는다. */
export async function savePhoto(petId: number, photo: PhotoChange) {
  if (photo === undefined) return true
  try {
    await (photo ? putPetPhoto(petId, photo) : deletePetPhoto(petId))
    return true
  } catch {
    return false
  }
}

// 목록과 상세가 같은 키 아래에 있어 함께 다시 받는다.
const refreshPets = (qc: QueryClient) => qc.invalidateQueries({ queryKey: PETS_KEY })

export function useUpdatePet(petId: number) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async ({ values, photo }: { values: UpdatePetRequest; photo: PhotoChange }) => {
      await updatePet(petId, values)
      return { photoSaved: await savePhoto(petId, photo) }
    },
    onSuccess: () => refreshPets(qc),
  })
}

export function useCreatePet() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async ({ values, photo }: { values: CreatePetRequest; photo: PhotoChange }) => {
      const pet = await createPet(values)
      return { pet, photoSaved: await savePhoto(pet.petId, photo) }
    },
    onSuccess: () => Promise.all([refreshPets(qc), qc.invalidateQueries({ queryKey: ME_KEY })]),
  })
}

export function useDeletePet() {
  const qc = useQueryClient()
  return useMutation({ mutationFn: deletePet, onSuccess: () => refreshPets(qc) })
}

const suggestionKey = (petId: number) => ['suggestion', petId]
const ruleKey = (petId: number) => ['trainingRule', petId]

export const useSuggestion = (petId: number) =>
  useQuery({ queryKey: suggestionKey(petId), queryFn: () => getSuggestion(petId), retry: false })

export const useTrainingRule = (petId: number) =>
  useQuery({ queryKey: ruleKey(petId), queryFn: () => getTrainingRule(petId) })

export function useUpdateTrainingRule(petId: number) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (r: TrainingRuleRequest) => putTrainingRule(petId, r),
    onSuccess: (rule) => {
      qc.setQueryData(ruleKey(petId), rule)
      // 리포트의 제안도 같은 규칙으로 계산한다.
      return Promise.all([suggestionKey(petId), ['report']].map((queryKey) => qc.invalidateQueries({ queryKey })))
    },
  })
}

export const useProgress = (petId: number | undefined, from: string, to: string, unit: ProgressUnit) =>
  useQuery({
    queryKey: ['progress', petId, from, to, unit],
    queryFn: () => getProgress(petId!, from, to, unit),
    enabled: petId !== undefined,
  })

export const usePlaces = (petId: number, from: string, to: string, unit: ProgressUnit) =>
  useQuery({ queryKey: ['places', petId, from, to, unit], queryFn: () => getPlaces(petId, from, to, unit) })

export const useViews = (petId: number, from: string, to: string, unit: ProgressUnit) =>
  useQuery({ queryKey: ['views', petId, from, to, unit], queryFn: () => getViews(petId, from, to, unit) })
