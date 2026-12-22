import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { createScene, listScenes } from '../lib/api/scenes'

const SCENES_KEY = ['scenes'] as const

export const useScenes = () => useQuery({ queryKey: SCENES_KEY, queryFn: listScenes })

export function useCreateScene() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: createScene,
    onSuccess: () => qc.invalidateQueries({ queryKey: SCENES_KEY }),
  })
}
