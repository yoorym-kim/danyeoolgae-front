import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { getZones, putSceneImage, putZones } from '../lib/api/scenes'
import type { ZoneInput } from '../types/zone'
import { dataUrlToBlob } from '../utils/video'

// 편집기는 처음 받은 값으로 시작하므로, 이전에 받아 둔 값을 다시 쓰지 않는다(gcTime 0).
export const useZones = (sceneId: number | undefined) =>
  useQuery({ queryKey: ['zones', sceneId], queryFn: () => getZones(sceneId!), gcTime: 0, enabled: sceneId !== undefined })

export function useSaveZones(sceneId: number) {
  const qc = useQueryClient()
  return useMutation({
    /** image는 구역을 그린 화면(data URL). 바꾸지 않았으면 넣지 않는다 */
    mutationFn: async ({ zones, image }: { zones: ZoneInput[]; image?: string }) => {
      await putZones(sceneId, zones)
      // 화면을 저장하지 못해도 구역은 저장됐다. 다음에 다시 고를 수 있다.
      if (image) await putSceneImage(sceneId, dataUrlToBlob(image)).catch(() => undefined)
    },
    // 장면 목록의 구역 수와 화면을 갱신한다.
    onSuccess: () => qc.invalidateQueries({ queryKey: ['scenes'] }),
  })
}
