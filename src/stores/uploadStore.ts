import { create } from 'zustand'
import { ApiError } from '../lib/api/client'
import { createSession } from '../lib/api/sessions'
import { cancelUpload, completeUpload, getPartUrls, putPart, startUpload } from '../lib/api/upload'
import type { StartedUpload } from '../types/upload'
import { uploadParts, videoContentType, withRetry } from '../utils/upload'
import { useAuthStore } from './authStore'

export type UploadPhase = 'idle' | 'preparing' | 'uploading' | 'completing' | 'cancelling' | 'failed' | 'done'

interface Job {
  file: File
  sceneId: number
  petIds: number[]
  sessionId?: number
  upload?: StartedUpload
  etags: Map<number, string>
}

interface UploadState {
  phase: UploadPhase
  fileName: string
  totalBytes: number
  uploadedBytes: number
  sessionId: number | null
  error: string
  notice: string
  begin: (input: { file: File; sceneId: number; petIds: number[] }) => void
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
}

// 화면을 벗어나도 업로드가 이어지도록 진행 중인 작업은 컴포넌트 밖에 둔다.
// 새로고침하면 사라진다(올린 파트를 조회하는 API가 없어 이어 올릴 수 없다).
let job: Job | null = null
let controller: AbortController | null = null
let running: Promise<void> = Promise.resolve()

const hasCode = (e: unknown, ...codes: string[]) => e instanceof ApiError && codes.includes(e.code)

export const useUploadStore = create<UploadState>((set, get) => {
  async function run(current: Job, signal: AbortSignal) {
    const update = (s: Partial<UploadState>) => {
      if (!signal.aborted) set(s)
    }
    try {
      update({ phase: 'preparing', error: '', notice: '' })
      if (current.sessionId === undefined) {
        const s = await createSession({ sceneId: current.sceneId, petIds: current.petIds, mode: 'UPLOAD' })
        current.sessionId = s.sessionId
        update({ sessionId: s.sessionId })
      }
      signal.throwIfAborted()
      const sessionId = current.sessionId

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
      })

      update({ phase: 'completing' })
      const parts = [...current.etags]
        .sort(([a], [b]) => a - b)
        .map(([partNumber, etag]) => ({ partNumber, etag }))
      // complete는 멱등이라 응답을 못 받아도 다시 보낼 수 있다.
      await withRetry(() => completeUpload(sessionId, parts), signal)
      update({ phase: 'done' })
    } catch (e) {
      if (signal.aborted) return
      // 어느 파트가 문제인지 계약에 없으므로 다시 시도할 때 전부 새로 올린다.
      if (hasCode(e, 'PART_MISSING', 'ETAG_MISMATCH')) current.etags.clear()
      if (hasCode(e, 'INVALID_SESSION_STATE', 'SESSION_NOT_FOUND')) current.upload = undefined
      if (hasCode(e, 'SESSION_NOT_FOUND')) current.sessionId = undefined
      const error = e instanceof TypeError ? '네트워크 연결을 확인해 주세요' : (e as Error).message
      set({ phase: 'failed', error })
    }
  }

  function launch() {
    if (!job) return
    controller = new AbortController()
    running = run(job, controller.signal)
  }

  return {
    ...initial,
    begin: ({ file, sceneId, petIds }) => {
      if (get().phase !== 'idle') return
      job = { file, sceneId, petIds, etags: new Map() }
      set({ ...initial, phase: 'preparing', fileName: file.name, totalBytes: file.size })
      launch()
    },
    retry: () => {
      if (get().phase !== 'failed') return
      set({ phase: 'preparing', error: '' })
      launch()
    },
    cancel: async () => {
      const { phase } = get()
      if (phase !== 'preparing' && phase !== 'uploading' && phase !== 'failed') return
      set({ phase: 'cancelling' })
      controller?.abort()
      await running
      const current = job
      let notice = '업로드를 취소했어요'
      if (current?.sessionId !== undefined) {
        try {
          await cancelUpload(current.sessionId)
        } catch (e) {
          if (!hasCode(e, 'UPLOAD_NOT_FOUND', 'INVALID_SESSION_STATE', 'SESSION_NOT_FOUND')) {
            notice = '업로드는 멈췄지만 서버에 올라간 조각은 정리하지 못했어요'
          }
        }
      }
      if (job !== current) return
      job = null
      set({ ...initial, notice })
    },
    reset: () => {
      controller?.abort()
      job = null
      set(initial)
    },
  }
})

// 로그아웃하면 이전 사용자의 업로드를 버린다.
useAuthStore.subscribe((s) => {
  if (!s.refreshToken && job) useUploadStore.getState().reset()
})
