import { create } from 'zustand'

/** 서버와 실시간으로 이어져 있는지. 이어져 있으면 주기적인 확인을 드물게 한다. */
export const useLiveStore = create<{ connected: boolean }>(() => ({ connected: false }))
