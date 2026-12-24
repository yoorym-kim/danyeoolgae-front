import { create } from 'zustand'
import { ApiError } from '../lib/api/client'
import { createSession } from '../lib/api/sessions'
import { cancelUpload, completeUpload, getPartUrls, getUpload, putPart, startUpload } from '../lib/api/upload'
import type { CreateSessionRequest, StartedUpload } from '../types/upload'
import { uploadParts, videoContentType, withRetry } from '../utils/upload'
import { isSameFile, loadRecord, removeRecord, saveRecord, type UploadRecord } from '../utils/uploadRecord'
import { keepAwake } from '../utils/wakeLock'
import { useAuthStore } from './authStore'

/** waiting은 연결이 끊겨 멈춘 상태로, 연결되거나 화면으로 돌아오면 알아서 이어 올린다. failed는 사람이 다시 시도해야 한다. */
export type UploadPhase = 'idle' | 'preparing' | 'uploading' | 'completing' | 'cancelling' | 'waiting' | 'failed' | 'done'

type Target = Required<Pick<CreateSessionRequest, 'sceneId' | 'petIds' | 'startedAt'>> & Pick<CreateSessionRequest, 'zones' | 'saveZones'>

interface Job {
  file: File
  /** 새 세션을 만들 때 쓴다. 기록에서 이어 올리는 작업에는 없다. */
  target?: Target
  sessionId?: number
  upload?: StartedUpload
  etags: Map<number, string>
  /** 저장된 기록에서 가져와 이번에는 올리지 않은 파트 */
  restored: number[]
}

interface UploadState {
  phase: UploadPhase
  fileName: string
  totalBytes: number
  uploadedBytes: number
  sessionId: number | null
  error: string
  notice: string
  /** 새로고침 전에 올리다 만 업로드 */
  resumable: UploadRecord | null
  begin: (input: Target & { file: File }) => void
  resume: (file: File) => void
  discard: () => Promise<void>
  retry: () => void
  cancel: () => Promise<void>
  reset: () => void
}

const initial = {
  phase: 'idle' as UploadPhase,
  fileName: '',
  totalBytes: 0,
  uploadedBytes: 0,
  sessionId: null,
  error: '',
  notice: '',
  resumable: null,
}

// 화면을 벗어나도 업로드가 이어지도록 진행 중인 작업은 컴포넌트 밖에 둔다.
// 새로고침하면 작업은 사라지고, 저장한 기록과 같은 파일을 다시 골라 이어 올린다.
let job: Job | null = null
let controller: AbortController | null = null
let running: Promise<void> = Promise.resolve()

const RETRY_MS = 10_000
let retryTimer: ReturnType<typeof setTimeout> | undefined

const hasCode = (e: unknown, ...codes: string[]) => e instanceof ApiError && codes.includes(e.code)

function persist({ file, sessionId, upload, etags }: Job) {
  if (sessionId === undefined || !upload) return removeRecord()
  saveRecord({ sessionId, fileName: file.name, fileSize: file.size, upload, parts: [...etags] })
}

/** 서버의 업로드를 중단한다. 조각이 남았을 수 있으면 false. */
async function abortOnServer(sessionId: number) {
  try {
    await cancelUpload(sessionId)
    return true
  } catch (e) {
    return hasCode(e, 'UPLOAD_NOT_FOUND', 'INVALID_SESSION_STATE', 'SESSION_NOT_FOUND')
  }
}

/** 올라간 파트를 저장소 기준으로 맞춘다. 응답을 못 받은 파트를 다시 올리지 않고, 사라진 파트를 올렸다고 여기지 않는다. */
async function syncParts(current: Job, sessionId: number) {
  try {
    const { uploadedParts } = await getUpload(sessionId)
    current.etags.clear()
    uploadedParts.forEach((p) => current.etags.set(p.partNumber, p.etag))
    current.restored = []
  } catch (e) {
    // 물어보지 못하면 이 기기의 기록으로 이어 간다. 이미 끝난 업로드도 아래의 완료 요청이 확인한다.
    if (hasCode(e, 'SESSION_NOT_FOUND')) throw e
  }
}

const cancelNotice = (cleaned: boolean) =>
  cleaned ? '업로드를 취소했어요' : '업로드는 멈췄지만 서버에 올라간 조각은 정리하지 못했어요'

export const useUploadStore = create<UploadState>((set, get) => {
  async function run(current: Job, signal: AbortSignal) {
    const update = (s: Partial<UploadState>) => {
      if (!signal.aborted) set(s)
    }
    try {
      update({ phase: 'preparing', error: '', notice: '' })
      if (current.sessionId === undefined) {
        const s = await createSession({ ...current.target!, mode: 'UPLOAD' })
        current.sessionId = s.sessionId
        update({ sessionId: s.sessionId })
      }
      signal.throwIfAborted()
      const sessionId = current.sessionId

      if (current.upload) await syncParts(current, sessionId)
      if (!current.upload) {
        const request = { contentType: videoContentType(current.file)!, sizeBytes: current.file.size }
        current.etags.clear()
        current.upload = await startUpload(sessionId, request).catch(async (e) => {
          // 이전 시작 요청이 서버에는 반영됐는데 응답을 못 받은 경우: 정리하고 다시 시작한다.
          if (!hasCode(e, 'INVALID_SESSION_STATE')) throw e
          await cancelUpload(sessionId)
          return startUpload(sessionId, request)
        })
      }
      signal.throwIfAborted()
      persist(current)

      update({ phase: 'uploading' })
      await uploadParts({
        file: current.file,
        partSize: current.upload.partSize,
        totalParts: current.upload.totalParts,
        etags: current.etags,
        signal,
        getUrls: (numbers) => getPartUrls(sessionId, numbers),
        put: putPart,
        onProgress: (uploadedBytes) => update({ uploadedBytes }),
        onPartDone: () => {
          if (!signal.aborted) persist(current)
        },
      })

      update({ phase: 'completing' })
      const parts = [...current.etags]
        .sort(([a], [b]) => a - b)
        .map(([partNumber, etag]) => ({ partNumber, etag }))
      // complete는 멱등이라 응답을 못 받아도 다시 보낼 수 있다.
      await withRetry(() => completeUpload(sessionId, parts), signal)
      if (!signal.aborted) removeRecord()
      update({ phase: 'done' })
    } catch (e) {
      if (signal.aborted) return
      if (!current.target && hasCode(e, 'SESSION_NOT_FOUND')) {
        removeRecord()
        job = null
        set({ ...initial, notice: '이전 업로드를 찾을 수 없어요. 처음부터 다시 올려 주세요' })
        return
      }
      // 서버가 어느 파트인지 알려 주지 않는다. 기록에서 가져온 파트를 먼저 의심하고, 없으면 전부 새로 올린다.
      if (hasCode(e, 'ETAG_MISMATCH') && current.restored.length) {
        current.restored.forEach((n) => current.etags.delete(n))
      } else if (hasCode(e, 'PART_MISSING', 'ETAG_MISMATCH')) current.etags.clear()
      if (hasCode(e, 'PART_MISSING', 'ETAG_MISMATCH')) current.restored = []
      if (hasCode(e, 'INVALID_SESSION_STATE', 'SESSION_NOT_FOUND')) current.upload = undefined
      if (hasCode(e, 'SESSION_NOT_FOUND')) current.sessionId = undefined
      persist(current)
      // 토큰 재발급이 연결 문제로 실패하면 401이 온다. 정말 로그아웃됐으면 스토어가 비워져 여기까지 오지 않는다.
      if (e instanceof TypeError || (e instanceof ApiError && (e.status === 401 || e.status >= 500))) {
        set({ phase: 'waiting' })
        clearTimeout(retryTimer)
        retryTimer = setTimeout(resumeWaiting, RETRY_MS)
      } else set({ phase: 'failed', error: (e as Error).message })
    }
  }

  function launch() {
    if (!job) return
    controller = new AbortController()
    running = run(job, controller.signal)
  }

  return {
    ...initial,
    resumable: loadRecord(),
    begin: ({ file, ...target }) => {
      if (get().phase !== 'idle') return
      removeRecord()
      job = { file, target, etags: new Map(), restored: [] }
      set({ ...initial, phase: 'preparing', fileName: file.name, totalBytes: file.size })
      launch()
    },
    resume: (file) => {
      const { phase, resumable } = get()
      if (phase !== 'idle' || !resumable || !isSameFile(resumable, file)) return
      const { sessionId, upload, parts } = resumable
      job = { file, sessionId, upload, etags: new Map(parts), restored: parts.map(([n]) => n) }
      set({ ...initial, phase: 'preparing', sessionId, fileName: file.name, totalBytes: file.size })
      launch()
    },
    discard: async () => {
      const { phase, resumable } = get()
      if (phase !== 'idle' || !resumable) return
      set({ phase: 'cancelling', fileName: resumable.fileName, totalBytes: resumable.fileSize })
      const cleaned = await abortOnServer(resumable.sessionId)
      // 그사이 로그아웃했으면 화면 상태는 이미 비워졌다.
      if (get().phase !== 'cancelling') return
      removeRecord()
      set({ ...initial, notice: cancelNotice(cleaned) })
    },
    retry: () => {
      const { phase } = get()
      if (phase !== 'failed' && phase !== 'waiting') return
      set({ phase: 'preparing', error: '' })
      launch()
    },
    cancel: async () => {
      const { phase } = get()
      if (phase !== 'preparing' && phase !== 'uploading' && phase !== 'waiting' && phase !== 'failed') return
      set({ phase: 'cancelling' })
      controller?.abort()
      await running
      const current = job
      const cleaned = current?.sessionId === undefined || (await abortOnServer(current.sessionId))
      if (job !== current) return
      job = null
      removeRecord()
      set({ ...initial, notice: cancelNotice(cleaned) })
    },
    reset: () => {
      controller?.abort()
      job = null
      removeRecord()
      set(initial)
    },
  }
})

function resumeWaiting() {
  const { phase, retry } = useUploadStore.getState()
  if (phase === 'waiting') retry()
}
globalThis.window?.addEventListener?.('online', resumeWaiting)
globalThis.window?.addEventListener?.('pageshow', resumeWaiting)
globalThis.document?.addEventListener('visibilitychange', () => document.visibilityState === 'visible' && resumeWaiting())

useUploadStore.subscribe(({ phase }) => keepAwake(phase === 'preparing' || phase === 'uploading' || phase === 'waiting' || phase === 'completing'))

// 로그아웃하면 이전 사용자의 업로드와 기록을 버린다.
useAuthStore.subscribe((s) => {
  if (!s.refreshToken) useUploadStore.getState().reset()
})
