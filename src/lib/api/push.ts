import { api } from './client'

/** 공개 키가 null이면 서버에서 푸시를 쓰지 않는다. */
export const getPushKey = () => api<{ publicKey: string | null }>('/push-subscriptions/key')
/** 같은 기기면 지금 로그인한 사람의 구독으로 바뀐다. */
export const addPushSubscription = (r: { endpoint: string; p256dh: string; auth: string }) =>
  api<{ subscriptionId: number }>('/push-subscriptions', { method: 'POST', body: JSON.stringify(r) })
export const deletePushSubscription = (id: number) => api<null>(`/push-subscriptions/${id}`, { method: 'DELETE' })
