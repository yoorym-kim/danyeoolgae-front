import type { components } from './openapi'

type Schemas = components['schemas']

export type CreateReportRequest = Schemas['CreateReport']
export type CreateLinkRequest = Schemas['CreateLink']
export type CreateSessionLinkRequest = Schemas['CreateSessionLink']
export type SharedOuting = Schemas['SharedOuting']
/** 링크로 여는 것. 기간 리포트이거나 외출 하나의 리포트다. */
export type LinkTarget = { reportId: number } | { sessionId: number; petId: number }
export type TrendPoint = Schemas['ProgressPoint']
export type CreatedReport = Schemas['ReportCreated']
export type ReportList = Schemas['ReportList']
export type PeriodReport = Schemas['TrendReport']
export type PeriodSummary = Schemas['ReportSummary']
export type IssuedLink = Schemas['ShareLinkCreated']
export type ShareLink = Schemas['ShareLinkItem']
export type ReportClip = Schemas['ReportClip']
export type SharedClip = Schemas['SharedClip']
export type SharedView = Schemas['SharedView']
