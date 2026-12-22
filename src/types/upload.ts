import type { components } from './openapi'

type Schemas = components['schemas']

export type CreateSessionRequest = Schemas['CreateSession']
export type StartUploadRequest = Schemas['StartRequest']
export type PartUrlsRequest = Schemas['PartUrlsRequest']
export type UploadedPart = Schemas['PartIn']
export type CreateSceneRequest = Schemas['CreateScene']
export type SceneItem = Schemas['SceneItem']
export type Scene = Schemas['SceneDto']
export type SessionStatus = NonNullable<Schemas['Item']['status']>

// 아래 응답들은 백엔드가 Map으로 돌려줘서 OpenAPI에 필드가 없다.
// SessionController·UploadController 구현을 보고 옮겼다. 백엔드에 DTO가 생기면 생성 타입으로 바꾼다.
export interface CreatedSession {
  sessionId: number
  status: SessionStatus
}

export interface SessionDetail {
  sessionId: number
  status: SessionStatus
  /** 분석 진행률 0~1. 분석 전에는 null */
  progress: number | null
}

export interface StartedUpload {
  uploadId: string
  partSize: number
  totalParts: number
}

export interface PartUrl {
  partNumber: number
  url: string
}
