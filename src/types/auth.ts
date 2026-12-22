export interface Tokens {
  accessToken: string
  refreshToken: string
  expiresIn: number
}

export interface Signed {
  userId: number
  email: string
  nickname: string
  householdId: number
}

export interface LoginRequest {
  email: string
  password: string
}

export interface SignupRequest extends LoginRequest {
  nickname: string
}
