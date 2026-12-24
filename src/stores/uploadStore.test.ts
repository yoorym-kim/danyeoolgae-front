import { beforeEach, describe, expect, it, vi } from 'vitest'
import { ApiError } from '../lib/api/client'
import { createSession } from '../lib/api/sessions'
import * as upload from '../lib/api/upload'
import { loadRecord, saveRecord, type UploadRecord } from '../utils/uploadRecord'

vi.mock('../lib/api/client', async (original) => {
  const actual = await original<typeof import('../lib/api/client')>()
  return { ...actual, ApiError: apiError.ApiError ??= actual.ApiError }
})
const apiError = vi.hoisted(() => ({}) as { ApiError?: typeof import('../lib/api/client').ApiError })
vi.mock('../lib/api/sessions', () => ({ createSession: vi.fn(async () => ({ sessionId: 7, status: 'PLANNED' })) }))
vi.mock('../lib/api/upload', () => ({
  startUpload: vi.fn(),
  getPartUrls: vi.fn(),
  getUpload: vi.fn(),
  completeUpload: vi.fn(),
  cancelUpload: vi.fn(),
  putPart: vi.fn(),
}))

// authStore가 import 시점에 localStorage를 읽으므로 import보다 먼저 만든다.
const stored = vi.hoisted(() => {
  const stored = new Map<string, string>()
  vi.stubGlobal('localStorage', {
    getItem: (k: string) => stored.get(k) ?? null,
    setItem: (k: string, v: string) => stored.set(k, v),
    removeItem: (k: string) => stored.delete(k),
  })
  return stored
})

const file = new File(['x'.repeat(25)], 'walk.mp4', { type: 'video/mp4' })
const record: UploadRecord = {
  sessionId: 3,
  fileName: 'walk.mp4',
  fileSize: 25,
  upload: { uploadId: 'u', partSize: 10, totalParts: 3 },
  parts: [[1, 'old-1']],
}
const mismatch = new ApiError(400, 'ETAG_MISMATCH', 'mismatch')

/** 새로고침처럼 저장 기록을 둔 채 스토어를 새로 만든다. */
async function load(saved?: UploadRecord) {
  if (saved) saveRecord(saved)
  vi.resetModules()
  return (await import('./uploadStore')).useUploadStore
}
const uploadedParts = () => vi.mocked(upload.putPart).mock.calls.map(([url]) => url).sort()
const settled = (store: Awaited<ReturnType<typeof load>>, phase: string) =>
  vi.waitFor(() => expect(store.getState().phase).toBe(phase))

beforeEach(() => {
  stored.clear()
  vi.clearAllMocks()
  vi.mocked(upload.startUpload).mockResolvedValue(record.upload)
  vi.mocked(upload.getUpload).mockRejectedValue(new ApiError(500, 'INTERNAL_ERROR', 'no')) // 물어보지 못할 때는 이 기기의 기록을 쓴다
  vi.mocked(upload.getPartUrls).mockImplementation(async (_id, ns) => ns.map((n) => ({ partNumber: n, url: `u${n}`, expiresIn: 900 })))
  vi.mocked(upload.putPart).mockImplementation(async (url) => `etag-${url}`)
  vi.mocked(upload.completeUpload).mockResolvedValue({ sessionId: 3, status: 'ENDED', duplicate: false })
  vi.mocked(upload.cancelUpload).mockResolvedValue(null)
})

describe('업로드 이어 올리기', () => {
  it('올린 파트를 기록하고, 끝나면 지운다', async () => {
    vi.mocked(upload.putPart).mockImplementation(async (url) => {
      if (url === 'u3') throw new ApiError(403, 'DENIED', 'denied')
      return `etag-${url}`
    })
    const store = await load()
    store.getState().begin({ file, sceneId: 1, petIds: [1], startedAt: '2026-12-22T09:00:00' })
    await settled(store, 'failed')
    expect(createSession).toHaveBeenCalledWith({ sceneId: 1, petIds: [1], startedAt: '2026-12-22T09:00:00', mode: 'UPLOAD' })
    expect(loadRecord()).toMatchObject({ sessionId: 7, fileName: 'walk.mp4', fileSize: 25 })
    expect(loadRecord()?.parts.map(([n]) => n).sort()).toEqual([1, 2])

    vi.mocked(upload.putPart).mockImplementation(async (url) => `etag-${url}`)
    store.getState().retry()
    await settled(store, 'done')
    expect(loadRecord()).toBeNull()
  })

  it('연결이 끊기면 기다렸다가 알아서 남은 파트를 올린다', async () => {
    vi.useFakeTimers()
    try {
      vi.mocked(upload.putPart).mockRejectedValue(new TypeError('Failed to fetch'))
      const store = await load(record)
      store.getState().resume(file)
      await vi.advanceTimersByTimeAsync(4_000) // 파트마다 세 번 시도하는 동안
      expect(store.getState().phase).toBe('waiting')
      expect(loadRecord()?.parts).toEqual([[1, 'old-1']])

      vi.mocked(upload.putPart).mockImplementation(async (url) => `etag-${url}`)
      await vi.advanceTimersByTimeAsync(10_000)
      expect(store.getState().phase).toBe('done')
      expect(createSession).not.toHaveBeenCalled()
    } finally {
      vi.useRealTimers()
    }
  })

  it('같은 파일이면 새 세션 없이 남은 파트만 올린다', async () => {
    const store = await load(record)
    store.getState().resume(new File(['x'], 'walk.mp4'))
    expect(store.getState().phase).toBe('idle')

    store.getState().resume(file)
    await settled(store, 'done')
    expect(createSession).not.toHaveBeenCalled()
    expect(upload.startUpload).not.toHaveBeenCalled()
    expect(uploadedParts()).toEqual(['u2', 'u3'])
    expect(upload.completeUpload).toHaveBeenCalledWith(3, [
      { partNumber: 1, etag: 'old-1' },
      { partNumber: 2, etag: 'etag-u2' },
      { partNumber: 3, etag: 'etag-u3' },
    ])
  })

  it('올라간 파트는 이 기기의 기록보다 서버를 믿는다', async () => {
    vi.mocked(upload.getUpload).mockResolvedValue({
      uploadId: 'u', partSize: 10, totalParts: 3, nextPart: 1,
      uploadedParts: [{ partNumber: 2, etag: 's2' }, { partNumber: 3, etag: 's3' }],
    })
    const store = await load(record) // 기록에는 1번만 있다
    store.getState().resume(file)
    await settled(store, 'done')
    expect(uploadedParts()).toEqual(['u1'])
    expect(upload.completeUpload).toHaveBeenCalledWith(3, [
      { partNumber: 1, etag: 'etag-u1' },
      { partNumber: 2, etag: 's2' },
      { partNumber: 3, etag: 's3' },
    ])
  })

  it('ETag가 어긋나면 기록에서 가져온 파트를 다시 올리고, 또 어긋나면 전부 올린다', async () => {
    vi.mocked(upload.completeUpload).mockRejectedValueOnce(mismatch).mockRejectedValueOnce(mismatch)
    const store = await load(record)
    store.getState().resume(file)
    await settled(store, 'failed')
    expect(loadRecord()?.parts.map(([n]) => n).sort()).toEqual([2, 3])

    vi.mocked(upload.putPart).mockClear()
    store.getState().retry()
    await settled(store, 'failed')
    expect(uploadedParts()).toEqual(['u1'])

    vi.mocked(upload.putPart).mockClear()
    store.getState().retry()
    await settled(store, 'done')
    expect(uploadedParts()).toEqual(['u1', 'u2', 'u3'])
  })

  it('세션이 사라졌으면 기록을 버리고 처음으로 돌아간다', async () => {
    vi.mocked(upload.getPartUrls).mockRejectedValue(new ApiError(404, 'SESSION_NOT_FOUND', 'none'))
    const store = await load(record)
    store.getState().resume(file)
    await vi.waitFor(() => expect(store.getState().notice).not.toBe(''))
    expect(store.getState()).toMatchObject({ phase: 'idle', resumable: null })
    expect(loadRecord()).toBeNull()
  })

  it('버리면 서버 업로드를 중단하고 기록을 지운다', async () => {
    const store = await load(record)
    await store.getState().discard()
    expect(upload.cancelUpload).toHaveBeenCalledWith(3)
    expect(loadRecord()).toBeNull()
    expect(store.getState().resumable).toBeNull()
  })

  it('로그아웃하면 기록을 지운다', async () => {
    saveRecord(record)
    stored.set('dyg.refreshToken', 't')
    const store = await load()
    const { useAuthStore } = await import('./authStore')
    useAuthStore.getState().clear()
    expect(loadRecord()).toBeNull()
    expect(store.getState().resumable).toBeNull()
  })

  it('깨진 기록은 무시한다', () => {
    stored.set('dyg.upload', '{')
    expect(loadRecord()).toBeNull()
    saveRecord({ ...record, parts: [[4, 'x']] })
    expect(loadRecord()).toBeNull()
  })
})
