import type { NotificationFilter, NotificationPage } from '../../types/notification'
import { notificationQuery } from '../../utils/notification'
import { api } from './client'

export const listNotifications = (filter: NotificationFilter) =>
  api<NotificationPage>(`/users/me/notifications?${notificationQuery(filter)}`)
export const readAllNotifications = () => api<{ updated: number }>('/users/me/notifications/read', { method: 'PUT' })
export const readNotification = (id: number) =>
  api<null>(`/users/me/notifications/${id}/read`, { method: 'PUT' })
