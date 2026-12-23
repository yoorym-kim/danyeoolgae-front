import type { Me } from '../../types/auth'
import { api } from './client'

export const getMe = () => api<Me>('/users/me')
export const withdraw = (password?: string) => api<null>('/users/me', { method: 'DELETE', body: JSON.stringify({ password }) })
export const updateMe = (nickname: string) => api<Me>('/users/me', { method: 'PATCH', body: JSON.stringify({ nickname }) })
