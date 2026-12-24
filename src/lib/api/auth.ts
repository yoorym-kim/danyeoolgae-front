import type { AuthOptions, EmailCodeSent, EmailCodeVerified, KakaoTokens, LoginRequest, Signed, SignupRequest, Tokens } from '../../types/auth'
import { api } from './client'

const post = <T>(path: string, body: unknown) =>
  api<T>(path, { method: 'POST', body: JSON.stringify(body) })

export const signup = (r: SignupRequest) => post<Signed>('/auth/signup', r)
export const login = (r: LoginRequest) => post<Tokens>('/auth/login', r)
export const logout = (refreshToken: string) => post<null>('/auth/logout', { refreshToken })
export const getAuthOptions = () => api<AuthOptions>('/auth/options')
export const sendEmailCode = (email: string) => post<EmailCodeSent>('/auth/email-code', { email })
export const verifyEmailCode = (r: { email: string; code: string }) => post<EmailCodeVerified>('/auth/email-code/verify', r)
export const kakaoLogin = (code: string) => post<KakaoTokens>('/auth/kakao', { code })
/** 이용약관에 동의한 뒤에만 부른다. */
export const kakaoSignup = (signupToken: string) => post<Tokens>('/auth/kakao/signup', { signupToken, termsAgreed: true })
