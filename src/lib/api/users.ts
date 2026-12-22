import type { Me } from '../../types/auth'
import { api } from './client'

export const getMe = () => api<Me>('/users/me')
export const updateMe = (nickname: string) => api<Me>('/users/me', { method: 'PATCH', body: JSON.stringify({ nickname }) })
