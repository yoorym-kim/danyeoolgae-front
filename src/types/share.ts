import type { components } from './openapi'

type Schemas = components['schemas']

export type CreateReportRequest = Schemas['CreateReport']
export type CreateLinkRequest = Schemas['CreateLink']
export type TrendPoint = Schemas['ProgressPoint']

// 아래 응답들은 백엔드가 Map으로 돌려줘서 OpenAPI에 필드가 없다.
// ShareController 구현을 보고 옮겼다. DTO가 생기면 생성 타입으로 바꾼다.
export interface CreatedReport {
  reportId: number
  status: string
  sessionCount: number
}

export interface ReportItem {
  reportId: number
  fromDate: string
  toDate: string
  sessionCount: number
}

export interface PeriodReport {
  reportId: number
  fromDate: string
  toDate: string
  trend: TrendPoint[]
}

export interface IssuedLink {
  linkId: number
  /** 발급 응답에서만 받을 수 있다 */
  url: string
  expiresAt: string
}

export interface ShareLink {
  linkId: number
  scope: string
  /** 아래 세 시각은 시간대 없는 UTC */
  expiresAt: string
  revokedAt: string | null
  accessCount: number
  lastAccessedAt: string | null
}

export interface SharedView {
  pet: { name: string; species: string }
  period: { from: string; to: string }
  trend: TrendPoint[]
  disclaimer: string
}
