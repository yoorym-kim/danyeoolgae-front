import type { components } from './openapi'

type Schemas = components['schemas']

export type Notification = Schemas['NotificationItem']
export type NotificationPage = Schemas['NotificationPage']
/** 받을 알림 종류 */
export type NotificationSettings = Schemas['NotificationSettings']

export interface NotificationFilter {
  type?: string
  status?: 'UNREAD' | 'READ' | ''
  page: number
  size: number
}
