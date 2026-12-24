import type { components } from './openapi'

type Schemas = components['schemas']

export type Zone = Schemas['ZoneOut']
export type ZoneInput = Schemas['ZoneIn']

/** 화면에서 찾은 구역. 끝날 때까지 PENDING이다 */
export type ZoneSuggestion = Schemas['SuggestedZones']

/** 0~1로 정규화한 [x, y] */
export type Point = [number, number]

/** 편집 중인 구역. key는 화면에서만 쓴다. */
export interface ZoneDraft {
  key: string
  name: string
  polygon: Point[]
  origin: string
}
