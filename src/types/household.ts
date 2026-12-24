import type { components } from './openapi'

type Schemas = components['schemas']

export type Household = Schemas['HouseholdDto']
export type Member = Schemas['MemberDto']
export type IssuedInvite = Schemas['InviteCreated']
export type InvitePreview = Schemas['InvitePreview']
export type InviteCheck = Schemas['InviteCheck']
