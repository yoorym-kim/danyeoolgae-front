import type { CreateSceneRequest, Scene, SceneItem } from '../../types/upload'
import { api } from './client'

export const listScenes = () => api<SceneItem[]>('/scenes')
export const createScene = (r: CreateSceneRequest) =>
  api<Scene>('/scenes', { method: 'POST', body: JSON.stringify(r) })
