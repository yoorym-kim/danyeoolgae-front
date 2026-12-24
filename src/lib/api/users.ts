import type { Me } from '../../types/auth'
import type { NotificationSettings } from '../../types/notification'
import { api } from './client'

export const getMe = () => api<Me>('/users/me')
export const withdraw = (password?: string) => api<null>('/users/me', { method: 'DELETE', body: JSON.stringify({ password }) })
export const updateMe = (nickname: string) => api<Me>('/users/me', { method: 'PATCH', body: JSON.stringify({ nickname }) })
export const getNotificationSettings = () => api<NotificationSettings>('/users/me/notification-settings')
export const updateNotificationSettings = (r: NotificationSettings) =>
  api<NotificationSettings>('/users/me/notification-settings', { method: 'PUT', body: JSON.stringify(r) })
