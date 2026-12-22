import type { LoginRequest, Signed, SignupRequest, Tokens } from '../../types/auth'
import { api } from './client'

const post = <T>(path: string, body: unknown) =>
  api<T>(path, { method: 'POST', body: JSON.stringify(body) })

export const signup = (r: SignupRequest) => post<Signed>('/auth/signup', r)
export const login = (r: LoginRequest) => post<Tokens>('/auth/login', r)
export const logout = (refreshToken: string) => post<null>('/auth/logout', { refreshToken })
