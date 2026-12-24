import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { getPushKey } from '../lib/api/push'
import { canLeave } from '../utils/layout'
import { isPushOn, openPath, renewPush, turnOffPush, turnOnPush } from '../utils/push'

const DEVICE_KEY = ['push', 'device']

export const usePushKey = (enabled: boolean) => useQuery({ queryKey: ['push', 'key'], queryFn: getPushKey, enabled })
export const usePushOn = () => useQuery({ queryKey: DEVICE_KEY, queryFn: isPushOn })

/** 이 기기의 푸시를 켜고 끈다. 켤 때는 공개 키를 넘긴다. */
export function useTogglePush() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (publicKey: string | null) => (publicKey ? turnOnPush(publicKey) : turnOffPush()),
    onSettled: () => qc.invalidateQueries({ queryKey: DEVICE_KEY }),
  })
}

/** 로그인한 화면이 열릴 때 구독을 다시 등록한다. */
export function useRenewPush() {
  const qc = useQueryClient()
  useEffect(() => {
    // 실패해도 다음에 열 때 다시 한다.
    void renewPush().then(() => qc.invalidateQueries({ queryKey: DEVICE_KEY }), () => undefined)
  }, [qc])
}

/** 푸시를 누르면 이미 열린 화면에서 바로 옮긴다. */
export function usePushNavigation() {
  const navigate = useNavigate()
  useEffect(() => {
    const sw = navigator.serviceWorker as ServiceWorkerContainer | undefined
    if (!sw) return
    const onMessage = (e: MessageEvent) => {
      const path = openPath(e.data)
      if (path && canLeave()) navigate(path)
    }
    sw.addEventListener('message', onMessage)
    return () => sw.removeEventListener('message', onMessage)
  }, [navigate])
}
