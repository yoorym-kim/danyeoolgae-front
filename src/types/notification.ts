import type { components } from './openapi'

type Schemas = components['schemas']

export type Notification = Schemas['NotificationItem']
export type NotificationPage = Schemas['NotificationPage']
export type NotificationSettings = Schemas['NotificationSettings']

export interface NotificationFilter {
  type?: string
  status?: 'UNREAD' | 'READ' | ''
  page: number
  size: number
}
