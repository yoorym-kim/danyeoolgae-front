export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? '/api/v1'

export const ROUTES = {
  home: '/',
  more: '/more',
  login: '/login',
  signup: '/signup',
  welcome: '/welcome',
  pets: '/pets',
  pet: '/pets/:petId',
  upload: '/upload',
  zones: '/zones',
  reports: '/reports',
  report: '/reports/:reportId',
  share: '/share/:token',
  notifications: '/notifications',
  progress: '/progress',
  sessions: '/sessions',
  session: '/sessions/:sessionId',
} as const
