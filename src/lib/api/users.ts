import type { EmailCodeSent, EmailCodeVerified, Me, Tokens } from '../../types/auth'
import type { NotificationSettings } from '../../types/notification'
import { api } from './client'

export const getMe = () => api<Me>('/users/me')
export const withdraw = (password?: string) => api<null>('/users/me', { method: 'DELETE', body: JSON.stringify({ password }) })
export const updateMe = (nickname: string) => api<Me>('/users/me', { method: 'PATCH', body: JSON.stringify({ nickname }) })
const post = <T>(path: string, body?: unknown) => api<T>(`/users/me${path}`, { method: 'POST', body: JSON.stringify(body) })
export const sendPasswordCode = () => post<EmailCodeSent>('/password/email-code')
export const verifyPasswordCode = (code: string) => post<EmailCodeVerified>('/password/email-code/verify', { code })
/** 모든 기기가 로그아웃되고, 이 기기는 돌려받은 토큰으로 계속 쓴다. */
export const changePassword = (r: { password: string; emailCode: string }) => api<Tokens>('/users/me/password', { method: 'PUT', body: JSON.stringify(r) })
export const sendFeedback = (content: string) => post<null>('/feedback', { content })
export const getNotificationSettings = () => api<NotificationSettings>('/users/me/notification-settings')
export const updateNotificationSettings = (r: NotificationSettings) =>
  api<NotificationSettings>('/users/me/notification-settings', { method: 'PUT', body: JSON.stringify(r) })
