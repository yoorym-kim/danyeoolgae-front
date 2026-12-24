import type { components } from './openapi'

type Schemas = components['schemas']

export type CreateSessionRequest = Schemas['CreateSession']
export type StartUploadRequest = Schemas['StartRequest']
export type PartUrlsRequest = Schemas['PartUrlsRequest']
export type UploadedPart = Schemas['PartIn']
export type CreateSceneRequest = Schemas['CreateScene']
export type SceneItem = Schemas['SceneItem']
export type Scene = Schemas['SceneDto']
export type CreatedSession = Schemas['SessionCreated']
/** 시작 시각을 고친 결과 */
export type ChangedStart = Schemas['Started']
export type SessionDetail = Schemas['SessionDetail']
export type SessionStatus = SessionDetail['status']
export type StartedUpload = Schemas['UploadStarted']
export type UploadProgress = Schemas['UploadProgress']
export type PartUrls = Schemas['PartUrls']
export type PartUrl = Schemas['PartUrl']
export type CompletedUpload = Schemas['UploadCompleted']
