import type { PartUrl } from '../types/upload'

export const MAX_BYTES = 5 * 1024 ** 3
const URL_BATCH = 20
const CONCURRENCY = 3
const ATTEMPTS = 3

/** 다시 시도해도 결과가 같은 오류 */
export class UploadError extends Error {}

/** 브라우저가 type을 비워 두는 경우가 있어 확장자로 보완한다. 지원하지 않으면 null. */
export function videoContentType(file: { name: string; type: string }) {
  if (file.type === 'video/mp4' || file.type === 'video/quicktime') return file.type
  if (file.type) return null
  if (/\.mp4$/i.test(file.name)) return 'video/mp4'
  if (/\.mov$/i.test(file.name)) return 'video/quicktime'
  return null
}

export function videoError(file: { name: string; type: string; size: number }) {
  if (!videoContentType(file)) return 'mp4 또는 mov만 올릴 수 있어요'
  if (file.size === 0) return '빈 파일이에요'
  if (file.size > MAX_BYTES) return '최대 5GB까지 올릴 수 있어요'
  return ''
}

/** 파트 번호(1부터)가 파일에서 차지하는 구간 */
export function partRange(partNumber: number, partSize: number, fileSize: number): [number, number] {
  const start = (partNumber - 1) * partSize
  return [start, Math.min(start + partSize, fileSize)]
}

/** 4xx 응답(408·429 제외)과 UploadError는 재시도하지 않는다. */
function isRetryable(e: unknown) {
  if (e instanceof UploadError) return false
  const status = (e as { status?: number }).status
  return status === undefined || status < 400 || status >= 500 || status === 408 || status === 429
}

export async function withRetry<T>(
  run: (attempt: number) => Promise<T>,
  signal: AbortSignal,
  delay: (attempt: number) => Promise<void> = (n) => new Promise((r) => setTimeout(r, n * 1000)),
): Promise<T> {
  for (let attempt = 1; ; attempt++) {
    signal.throwIfAborted()
    try {
      return await run(attempt)
    } catch (e) {
      if (signal.aborted || attempt >= ATTEMPTS || !isRetryable(e)) throw e
      await delay(attempt)
    }
  }
}

interface UploadPartsOptions {
  file: Blob
  partSize: number
  totalParts: number
  /** 이미 올린 파트. 성공할 때마다 여기에 채우므로 실패 후 다시 부르면 남은 파트만 올린다. */
  etags: Map<number, string>
  signal: AbortSignal
  getUrls: (partNumbers: number[]) => Promise<PartUrl[]>
  put: (url: string, body: Blob, signal: AbortSignal, onProgress: (loaded: number) => void) => Promise<string>
  onProgress: (uploadedBytes: number) => void
  onPartDone?: () => void
  delay?: (attempt: number) => Promise<void>
}

export async function uploadParts(o: UploadPartsOptions) {
  const size = (n: number) => {
    const [start, end] = partRange(n, o.partSize, o.file.size)
    return end - start
  }
  const pending: number[] = []
  let done = 0
  for (let n = 1; n <= o.totalParts; n++) {
    if (o.etags.has(n)) done += size(n)
    else pending.push(n)
  }
  const inFlight = new Map<number, number>()
  const report = () => o.onProgress([...inFlight.values()].reduce((a, b) => a + b, done))
  report()

  // 한 파트가 끝내 실패하면 같이 올리던 파트도 멈춘다.
  const stop = new AbortController()
  const signal = AbortSignal.any([o.signal, stop.signal])

  for (let i = 0; i < pending.length; i += URL_BATCH) {
    const batch = pending.slice(i, i + URL_BATCH)
    const urls = new Map(
      (await withRetry(() => o.getUrls(batch), signal, o.delay)).map((u) => [u.partNumber, u.url]),
    )
    const queue = [...batch]
    let failure: { error: unknown } | undefined

    const worker = async () => {
      for (let n = queue.shift(); n !== undefined && !signal.aborted; n = queue.shift()) {
        const part = n
        try {
          const etag = await withRetry(
            async (attempt) => {
              inFlight.set(part, 0)
              // 첫 시도 이후에는 URL이 만료됐을 수 있어 새로 받는다.
              const url = attempt === 1 ? urls.get(part) : (await o.getUrls([part]))[0]?.url
              if (!url) throw new UploadError('업로드 주소를 받지 못했습니다')
              const body = o.file.slice(...partRange(part, o.partSize, o.file.size))
              return o.put(url, body, signal, (loaded) => {
                inFlight.set(part, loaded)
                report()
              })
            },
            signal,
            o.delay,
          )
          o.etags.set(part, etag)
          done += size(part)
          o.onPartDone?.()
        } catch (error) {
          failure ??= { error }
          stop.abort()
        } finally {
          inFlight.delete(part)
          report()
        }
      }
    }
    await Promise.all(Array.from({ length: CONCURRENCY }, worker))
    o.signal.throwIfAborted()
    if (failure) throw failure.error
  }
}
