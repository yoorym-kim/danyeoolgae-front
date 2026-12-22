import type { CreateSceneRequest, Scene, SceneItem } from '../../types/upload'
import type { Zone, ZoneInput } from '../../types/zone'
import { api } from './client'

export const listScenes = () => api<SceneItem[]>('/scenes')
export const createScene = (r: CreateSceneRequest) =>
  api<Scene>('/scenes', { method: 'POST', body: JSON.stringify(r) })
export const getZones = (sceneId: number) => api<Zone[]>(`/scenes/${sceneId}/zones`)
/** 장면의 구역 전체를 바꾼다. */
export const putZones = (sceneId: number, zones: ZoneInput[]) =>
  api<unknown>(`/scenes/${sceneId}/zones`, { method: 'PUT', body: JSON.stringify({ zones }) })
