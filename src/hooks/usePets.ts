import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { createPet, getPet, getProgress, listPets, updatePet } from '../lib/api/pets'
import type { UpdatePetRequest } from '../types/pet'
import type { ProgressUnit } from '../types/report'

export const PETS_KEY = ['pets'] as const

export const usePets = () => useQuery({ queryKey: PETS_KEY, queryFn: listPets })

export const usePet = (petId: number) =>
  useQuery({ queryKey: [...PETS_KEY, petId], queryFn: () => getPet(petId) })

export function useUpdatePet(petId: number) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (r: UpdatePetRequest) => updatePet(petId, r),
    // 목록과 상세가 같은 키 아래에 있어 함께 다시 받는다.
    onSuccess: () => qc.invalidateQueries({ queryKey: PETS_KEY }),
  })
}

export function useCreatePet() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: createPet,
    onSuccess: () => qc.invalidateQueries({ queryKey: PETS_KEY }),
  })
}

export const useProgress = (petId: number | undefined, from: string, to: string, unit: ProgressUnit) =>
  useQuery({
    queryKey: ['progress', petId, from, to, unit],
    queryFn: () => getProgress(petId!, from, to, unit),
    enabled: petId !== undefined,
  })
