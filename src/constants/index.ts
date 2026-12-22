export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? '/api/v1'

export const ROUTES = {
  home: '/',
  login: '/login',
  signup: '/signup',
  pets: '/pets',
  upload: '/upload',
  zones: '/zones',
} as const
