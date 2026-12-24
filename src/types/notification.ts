import type { components } from './openapi'

type Schemas = components['schemas']

export type Notification = Omit<Schemas['NotificationItem'], 'type'> & {
  type: Schemas['NotificationItem']['type'] | 'DAILY_DIGEST'
  /** 하루 요약(DAILY_DIGEST)일 때만 있다. 요약한 날(yyyy-MM-dd)과 그날 분석을 마친 외출 수 */
  date?: string | null
  sessions?: number | null
}
export type NotificationPage = Omit<Schemas['NotificationPage'], 'items'> & { items: Notification[] }
/** 받을 알림 종류와 푸시를 미루는 시간(HH:mm, 한국 시각). 두 시각은 함께 있거나 함께 없다 */
export type NotificationSettings = Schemas['NotificationSettings'] & {
  digest: boolean
  quietStart: string | null
  quietEnd: string | null
}

export interface NotificationFilter {
  type?: string
  status?: 'UNREAD' | 'READ' | ''
  page: number
  size: number
}
