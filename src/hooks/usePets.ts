import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { createPet, listPets } from '../lib/api/pets'

export const PETS_KEY = ['pets'] as const

export const usePets = () => useQuery({ queryKey: PETS_KEY, queryFn: listPets })

export function useCreatePet() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: createPet,
    onSuccess: () => qc.invalidateQueries({ queryKey: PETS_KEY }),
  })
}
