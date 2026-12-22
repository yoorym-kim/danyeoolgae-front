// 서버와 주고받는 시각은 시간대 없는 한국 시각이다. 기기 시간대와 무관하게 계산한다.
// 한국은 서머타임이 없어 +9시간으로 고정한다.
const OFFSET = 9 * 60 * 60 * 1000

/** epoch(ms) → "YYYY-MM-DDTHH:mm:ss" (한국 시각) */
export const toKst = (ms: number) => new Date(ms + OFFSET).toISOString().slice(0, 19)

/** datetime-local 입력 값 */
export const toKstInput = (ms: number) => toKst(ms).slice(0, 16)

/** 시간대가 없으면 한국 시각으로 읽는다. 읽을 수 없으면 NaN. */
export const fromKst = (value: string) => Date.parse(/(Z|[+-]\d\d:?\d\d)$/.test(value) ? value : `${value}+09:00`)

/** 녹화가 끝난 때에 파일이 저장됐다고 보고 시작 시각을 추정한다. */
export function suggestStartedAt(lastModified: number, durationSec: number | null) {
  const length = durationSec && Number.isFinite(durationSec) ? durationSec * 1000 : 0
  return toKstInput(lastModified - length)
}

export function startedAtError(value: string, now: number) {
  const at = fromKst(value)
  if (Number.isNaN(at)) return '외출 시작 시각을 입력해 주세요'
  return at > now ? '미래 시각은 넣을 수 없어요' : ''
}
