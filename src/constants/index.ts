export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? '/api/v1'

/** 안내 문구에 쓰는 보관 기간(일). 서버의 VIDEO_RETENTION_DAYS, DataCleanup.ACCOUNT_DAYS와 같게 둔다. */
export const VIDEO_DAYS = 30
export const ACCOUNT_DAYS = 30

/** 건의를 받는 주소 */
export const CONTACT_EMAIL = 'danyeoolgae@gmail.com'

export const ROUTES = {
  home: '/',
  more: '/more',
  account: '/account',
  login: '/login',
  kakaoLogin: '/login/kakao', // 서버 KakaoLogin의 redirectUri와 같게 둔다
  signup: '/signup',
  welcome: '/welcome',
  pets: '/pets',
  pet: '/pets/:petId',
  upload: '/upload',
  zones: '/zones',
  reports: '/reports',
  report: '/reports/:reportId',
  reportScenes: '/reports/:reportId/scenes',
  share: '/share/:token',
  family: '/family',
  invite: '/invite/:token', // 서버 HouseholdController가 만드는 주소와 같게 둔다
  notifications: '/notifications', // 화면은 없고 홈에서 알림 창을 연다. 서버의 푸시가 이 주소를 쓴다
  progress: '/progress',
  sessions: '/sessions',
  session: '/sessions/:sessionId',
  sessionScenes: '/sessions/:sessionId/scenes',
} as const

/** 푸시의 /notifications 주소로 들어오면 이 값을 들고 홈으로 가서 알림 창을 연다. */
export const OPEN_NOTIFICATIONS = { notifications: true }
