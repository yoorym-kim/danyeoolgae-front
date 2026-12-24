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

export interface SignupRequest extends LoginRequest {
  /** 서버가 이메일을 확인할 때만 보낸다 */
  emailCode?: string
  termsAgreed: true
}

export type AuthOptions = components['schemas']['AuthOptions']
export type EmailCodeSent = components['schemas']['Sent']
export type EmailCodeVerified = components['schemas']['Verified']
export type KakaoTokens = components['schemas']['KakaoTokens']
