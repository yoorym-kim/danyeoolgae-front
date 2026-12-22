import type { components } from './openapi'

type Schemas = components['schemas']

export type Notification = Schemas['NotificationItem']
export type NotificationPage = Schemas['NotificationPage']

export interface NotificationFilter {
  type?: string
  status?: 'UNREAD' | 'READ' | ''
  page: number
  size: number
}
