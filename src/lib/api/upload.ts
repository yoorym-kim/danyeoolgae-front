import type {
  CompletedUpload,
  PartUrls,
  StartedUpload,
  StartUploadRequest,
  UploadedPart,
} from '../../types/upload'
import { UploadError } from '../../utils/upload'
import { api } from './client'

const post = <T>(path: string, body: unknown) =>
  api<T>(path, { method: 'POST', body: JSON.stringify(body) })

const base = (sessionId: number) => `/sessions/${sessionId}/upload`

export const startUpload = (sessionId: number, r: StartUploadRequest) =>
  post<StartedUpload>(base(sessionId), r)
export const getPartUrls = async (sessionId: number, partNumbers: number[]) =>
  (await post<PartUrls>(`${base(sessionId)}/part-urls`, { partNumbers })).urls
export const completeUpload = (sessionId: number, parts: UploadedPart[]) =>
  post<CompletedUpload>(`${base(sessionId)}/complete`, { parts })
export const cancelUpload = (sessionId: number) => api<null>(base(sessionId), { method: 'DELETE' })

/** presigned URL로 파트 하나를 올리고 ETag를 돌려준다. 업로드 진행률이 필요해 XHR을 쓴다. */
export function putPart(url: string, body: Blob, signal: AbortSignal, onProgress: (loaded: number) => void) {
  return new Promise<string>((resolve, reject) => {
    signal.throwIfAborted()
    const xhr = new XMLHttpRequest()
    const abort = () => xhr.abort()
    signal.addEventListener('abort', abort)
    xhr.upload.onprogress = (e) => onProgress(e.loaded)
    xhr.onloadend = () => {
      signal.removeEventListener('abort', abort)
      if (signal.aborted) return reject(signal.reason)
      if (xhr.status < 200 || xhr.status >= 300) return reject(new Error('파트 업로드에 실패했습니다'))
      // 저장소 CORS 설정에서 ETag를 노출하지 않으면 읽을 수 없다. 다시 올려도 같으므로 재시도하지 않는다.
      const etag = xhr.getResponseHeader('ETag')
      if (etag) resolve(etag)
      else reject(new UploadError('저장소 응답에서 ETag를 읽을 수 없습니다'))
    }
    try {
      xhr.open('PUT', url)
      xhr.send(body)
    } catch (e) {
      signal.removeEventListener('abort', abort)
      reject(e)
    }
  })
}
