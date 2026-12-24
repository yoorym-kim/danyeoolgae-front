import type { components } from '../../types/openapi'
import { api } from './client'

type Schemas = components['schemas']

/** 공개 키가 null이면 서버에서 푸시를 쓰지 않는다. */
export const getPushKey = () => api<Schemas['PushKey']>('/push-subscriptions/key')
/** 같은 기기면 지금 로그인한 사람의 구독으로 바뀐다. */
export const addPushSubscription = (r: Schemas['Subscribe']) =>
  api<Schemas['Subscribed']>('/push-subscriptions', { method: 'POST', body: JSON.stringify(r) })
export const deletePushSubscription = (id: number) => api<null>(`/push-subscriptions/${id}`, { method: 'DELETE' })
