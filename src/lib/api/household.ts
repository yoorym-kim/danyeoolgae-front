import type { Household, InvitePreview, IssuedInvite, Member } from '../../types/household'
import { api, publicApi } from './client'

const memberPath = (householdId: number, userId: number) => `/households/${householdId}/members/${userId}`

export const getHousehold = () => api<Household>('/households/me')
export const createInvite = (householdId: number) => api<IssuedInvite>(`/households/${householdId}/invites`, { method: 'POST', body: '{}' })
export const changeRole = (householdId: number, userId: number, role: Member['role']) =>
  api<Household>(memberPath(householdId, userId), { method: 'PATCH', body: JSON.stringify({ role }) })
export const removeMember = (householdId: number, userId: number) => api<null>(memberPath(householdId, userId), { method: 'DELETE' })

export const viewInvite = (token: string) => publicApi<InvitePreview>(`/invites/${encodeURIComponent(token)}`)
export const acceptInvite = (token: string) => api<unknown>(`/invites/${encodeURIComponent(token)}/accept`, { method: 'POST' })
