import type { components } from './openapi'

type Schemas = components['schemas']

export type CreateReportRequest = Schemas['CreateReport']
export type CreateLinkRequest = Schemas['CreateLink']
export type TrendPoint = Schemas['ProgressPoint']
export type CreatedReport = Schemas['ReportCreated']
export type ReportList = Schemas['ReportList']
export type PeriodReport = Schemas['TrendReport']
export type IssuedLink = Schemas['ShareLinkCreated']
export type ShareLink = Schemas['ShareLinkItem']
export type SharedView = Schemas['SharedView']
