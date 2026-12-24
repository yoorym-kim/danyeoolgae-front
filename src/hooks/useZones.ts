import { useEffect, useRef } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { getSuggestion, getZones, putSceneImage, putZones, requestZones } from '../lib/api/scenes'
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

const POLL_MS = 2000
/** 분석 중인 영상이 있으면 그 뒤에 찾는다. 이만큼 기다려도 답이 없으면 직접 그리게 한다 */
const WAIT_MS = 120_000

/** 화면에서 구역을 찾아 달라고 하고 끝날 때까지 기다린다. 화면을 떠나면 그만 묻는다. */
export function useFindZones(sceneId: number) {
  const left = useRef(false)
  useEffect(() => {
    left.current = false
    return () => { left.current = true }
  }, [])
  return useMutation({
    /** image는 배경 화면(data URL). 장면에 저장된 화면이면 넣지 않는다 */
    mutationFn: async (image?: string): Promise<ZoneInput[]> => {
      let s = await requestZones(sceneId, image ? dataUrlToBlob(image) : undefined)
      const until = Date.now() + WAIT_MS
      while (s.status === 'PENDING') {
        if (left.current) return []
        if (Date.now() > until) throw new Error('찾는 데 오래 걸리고 있어요. 지금은 직접 그려 주세요.')
        await new Promise((resolve) => setTimeout(resolve, POLL_MS))
        s = await getSuggestion(sceneId, s.suggestionId)
      }
      if (s.status === 'FAILED') throw new Error('이 화면에서는 찾지 못했어요. 직접 그려 주세요.')
      return s.zones
    },
  })
}
