import type { components } from './openapi'

export type Me = components['schemas']['Me']

export interface Tokens {
  accessToken: string
  refreshToken: string
  expiresIn: number
}

export interface Signed {
  userId: number
  email: string
  nickname: string | null
  householdId: number
}

export interface LoginRequest {
  email: string
  password: string
}

export type SignupRequest = LoginRequest
