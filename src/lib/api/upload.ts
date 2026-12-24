import type {
  CompletedUpload,
  PartUrls,
  StartedUpload,
  StartUploadRequest,
  UploadedPart,
  UploadProgress,
} from '../../types/upload'
import { UploadError } from '../../utils/upload'
import { api } from './client'

const post = <T>(path: string, body: unknown) =>
  api<T>(path, { method: 'POST', body: JSON.stringify(body) })

const base = (sessionId: number) => `/sessions/${sessionId}/upload`

export const startUpload = (sessionId: number, r: StartUploadRequest) =>
  post<StartedUpload>(base(sessionId), r)
/** 저장소에 실제로 올라간 파트 */
export const getUpload = (sessionId: number) => api<UploadProgress>(base(sessionId))
export const getPartUrls = async (sessionId: number, partNumbers: number[]) =>
  (await post<PartUrls>(`${base(sessionId)}/part-urls`, { partNumbers })).urls
export const completeUpload = (sessionId: number, parts: UploadedPart[]) =>
  post<CompletedUpload>(`${base(sessionId)}/complete`, { parts })
export const cancelUpload = (sessionId: number) => api<null>(base(sessionId), { method: 'DELETE' })

/** 이만큼 아무것도 오가지 않으면 끊긴 것으로 본다. 화면이 꺼졌다 켜지면 끊긴 전송이 오류 없이 멈춰 있을 수 있어 더 짧게 본다. */
const STALLED_MS = 45_000
const STALLED_AFTER_WAKE_MS = 10_000

/** presigned URL로 파트 하나를 올리고 ETag를 돌려준다. 업로드 진행률이 필요해 XHR을 쓴다. */
export function putPart(url: string, body: Blob, signal: AbortSignal, onProgress: (loaded: number) => void) {
  return new Promise<string>((resolve, reject) => {
    signal.throwIfAborted()
    const xhr = new XMLHttpRequest()
    const abort = () => xhr.abort()
    let timer = 0
    const watch = (ms: number) => {
      clearTimeout(timer)
      timer = window.setTimeout(abort, ms)
    }
    const woke = () => document.visibilityState === 'visible' && watch(STALLED_AFTER_WAKE_MS)
    document.addEventListener('visibilitychange', woke)
    const finish = () => {
      clearTimeout(timer)
      document.removeEventListener('visibilitychange', woke)
      signal.removeEventListener('abort', abort)
    }
    signal.addEventListener('abort', abort)
    xhr.upload.onprogress = (e) => {
      watch(STALLED_MS)
      onProgress(e.loaded)
    }
    xhr.onloadend = () => {
      finish()
      if (signal.aborted) return reject(signal.reason)
      if (xhr.status === 0) return reject(new TypeError('연결이 끊겼습니다')) // fetch와 같은 종류로 맞춘다
      if (xhr.status < 200 || xhr.status >= 300) return reject(new Error('파트 업로드에 실패했습니다'))
      // 저장소 CORS 설정에서 ETag를 노출하지 않으면 읽을 수 없다. 다시 올려도 같으므로 재시도하지 않는다.
      const etag = xhr.getResponseHeader('ETag')
      if (etag) resolve(etag)
      else reject(new UploadError('저장소 응답에서 ETag를 읽을 수 없습니다'))
    }
    try {
      xhr.open('PUT', url)
      xhr.send(body)
      watch(STALLED_MS)
    } catch (e) {
      finish()
      reject(e)
    }
  })
}
