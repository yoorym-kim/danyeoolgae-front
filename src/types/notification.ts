// 알림 목록 응답은 백엔드가 Map으로 돌려줘서 OpenAPI에 필드가 없다.
// NotificationController 구현을 보고 옮겼다. DTO가 생기면 생성 타입으로 바꾼다.
export interface Notification {
  notificationId: number
  type: string
  sessionId: number
  /** 시간대 없는 시각 */
  createdAt: string
  read: boolean
}

export interface NotificationPage {
  items: Notification[]
  page: number
  totalElements: number
}

export interface NotificationFilter {
  type?: string
  status?: 'UNREAD' | 'READ' | ''
  page: number
  size: number
}
