import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { getZones, putZones } from '../lib/api/scenes'
import type { ZoneInput } from '../types/zone'

// 편집기는 처음 받은 값으로 시작하므로, 이전에 받아 둔 값을 다시 쓰지 않는다(gcTime 0).
export const useZones = (sceneId: number | undefined) =>
  useQuery({ queryKey: ['zones', sceneId], queryFn: () => getZones(sceneId!), gcTime: 0, enabled: sceneId !== undefined })

export function useSaveZones(sceneId: number) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (zones: ZoneInput[]) => putZones(sceneId, zones),
    // 장면 목록의 구역 수를 갱신한다.
    onSuccess: () => qc.invalidateQueries({ queryKey: ['scenes'] }),
  })
}
