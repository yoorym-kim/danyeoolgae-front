import type { StartedUpload } from '../types/upload'

const KEY = 'dyg.upload'

/** 새로고침 뒤에도 이어 올릴 수 있게 남기는 기록. 어느 세션인지 찾는 데 쓰고, 올라간 파트는 서버에 다시 묻는다. 서버에 묻지 못하면 이 기록을 쓴다. */
export interface UploadRecord {
  sessionId: number
  fileName: string
  fileSize: number
  upload: StartedUpload
  /** [파트 번호, ETag] */
  parts: [number, string][]
}

export const isSameFile = (record: UploadRecord, file: { name: string; size: number }) =>
  record.fileName === file.name && record.fileSize === file.size

// 저장 공간이 막혀 있어도 업로드 자체는 계속되어야 하므로 오류를 삼킨다.
export function saveRecord(record: UploadRecord) {
  try {
    localStorage.setItem(KEY, JSON.stringify(record))
  } catch {
    // 이어 올리기만 못 하게 된다.
  }
}

export function removeRecord() {
  try {
    localStorage.removeItem(KEY)
  } catch {
    // 남은 기록은 서버가 거절하면 다시 지운다.
  }
}

export function loadRecord(): UploadRecord | null {
  try {
    const r = JSON.parse(localStorage.getItem(KEY) ?? 'null') as UploadRecord | null
    const valid =
      r &&
      Number.isInteger(r.sessionId) &&
      typeof r.fileName === 'string' &&
      r.fileSize > 0 &&
      typeof r.upload?.uploadId === 'string' &&
      r.upload.partSize > 0 &&
      r.upload.totalParts === Math.ceil(r.fileSize / r.upload.partSize) &&
      Array.isArray(r.parts) &&
      r.parts.every(([n, etag]) => Number.isInteger(n) && n >= 1 && n <= r.upload.totalParts && typeof etag === 'string')
    return valid ? r : null
  } catch {
    return null
  }
}
