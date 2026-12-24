import { API_BASE_URL } from '../../constants'
import { sseParser, type ServerEvent } from '../../utils/sse'
import { ApiError, freshAccessToken } from './client'

/** 서버는 20초마다 신호를 보낸다. 이만큼 조용하면 끊긴 것으로 본다. */
const SILENT_MS = 50_000

/**
 * 서버가 보내는 변경을 받는다. 끊기면 끝난다.
 * EventSource는 헤더를 보내지 못해 주소에 토큰을 넣어야 하므로 fetch로 연다.
 */
export async function readStream(signal: AbortSignal, onOpen: () => void, onEvent: (e: ServerEvent) => void) {
  const token = await freshAccessToken()
  const silent = new AbortController()
  let timer = 0
  const watch = () => {
    clearTimeout(timer)
    timer = window.setTimeout(() => silent.abort(), SILENT_MS)
  }
  try {
    watch()
    const res = await fetch(`${API_BASE_URL}/stream/events`, {
      headers: { Authorization: `Bearer ${token}` },
      cache: 'no-store',
      signal: AbortSignal.any([signal, silent.signal]),
    })
    if (!res.ok || !res.body) throw new ApiError(res.status, 'STREAM', '실시간 연결에 실패했습니다')
    onOpen()
    const reader = res.body.getReader()
    const decoder = new TextDecoder()
    const parse = sseParser()
    for (;;) {
      const { done, value } = await reader.read()
      if (done) return
      watch()
      parse(decoder.decode(value, { stream: true })).forEach(onEvent)
    }
  } finally {
    clearTimeout(timer)
  }
}
