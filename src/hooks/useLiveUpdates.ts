import { useQueryClient } from '@tanstack/react-query'
import { useEffect } from 'react'
import { readStream } from '../lib/api/stream'
import { useLiveStore } from '../stores/liveStore'
import type { SessionDetail, SessionStatus } from '../types/upload'
import type { ServerEvent } from '../utils/sse'

interface StatusEvent {
  sessionId: number
  status: SessionStatus
  progress: number | null
}

const wait = (ms: number, signal: AbortSignal) =>
  new Promise<void>((resolve) => {
    const done = () => {
      clearTimeout(timer)
      resolve()
    }
    const timer = setTimeout(done, ms)
    signal.addEventListener('abort', done, { once: true })
  })

/** 분석 상태와 새 알림을 서버가 알려 주는 대로 화면에 반영한다. 연결하지 못하면 화면들이 스스로 주기적으로 확인한다. */
export function useLiveUpdates() {
  const qc = useQueryClient()
  useEffect(() => {
    const controller = new AbortController()
    const { signal } = controller
    const refresh = (...keys: unknown[][]) => keys.forEach((queryKey) => void qc.invalidateQueries({ queryKey }))

    const onEvent = ({ name, data }: ServerEvent) => {
      if (name === 'alert.created') return refresh(['notifications'])
      if (name !== 'session.status') return
      const { sessionId, status, progress } = JSON.parse(data) as StatusEvent
      const key = ['session', sessionId]
      const known = qc.getQueryData<SessionDetail>(key)
      // 진행률은 받은 값을 바로 쓰고, 상태가 바뀌면 등급과 아이 지정 여부까지 다시 받는다.
      if (known?.status === status) return qc.setQueryData<SessionDetail>(key, { ...known, progress })
      refresh(key)
      if (status !== 'ANALYZING' || progress === 0) refresh(['sessions'])
      if (status === 'ANALYZED') refresh(['pets', 'insights'], ['suggestion'])
    }

    let again = false
    void (async () => {
      for (let delay = 1000; !signal.aborted; delay = Math.min(delay * 2, 60_000)) {
        await readStream(
          signal,
          () => {
            delay = 500
            useLiveStore.setState({ connected: true })
            // 끊긴 동안 놓친 변경을 채운다. 우리집에서 빠지면 서버가 연결을 끊으므로 다시 연결했을 때는 모두 새로 받는다.
            if (again) void qc.invalidateQueries()
            else refresh(['session'], ['sessions'], ['notifications'])
            again = true
          },
          onEvent,
        ).catch(() => undefined)
        useLiveStore.setState({ connected: false })
        await wait(delay, signal)
      }
    })()
    return () => controller.abort()
  }, [qc])
}
