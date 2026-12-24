/** 조정바가 멈추는 곳(분). 짧은 외출은 촘촘하게, 긴 외출은 성기게 고른다. 마지막은 제한 없음이다. */
export const STOPS = [0, 5, 10, 15, 20, 30, 45, 60, 90, 120, 180, 240, 360, 480, null] as const
export const LAST = STOPS.length - 1

/** 조정바 두 손잡이의 자리 */
export type LengthRange = [start: number, end: number]
export const ANY_LENGTH: LengthRange = [0, LAST]

const text = (minutes: number) => {
  const h = Math.floor(minutes / 60)
  const m = minutes % 60
  return [h && `${h}시간`, (m || !h) && `${m}분`].filter(Boolean).join(' ')
}

export const stopText = (index: number) => {
  const minutes = STOPS[index]
  return minutes === null ? '제한 없음' : text(minutes)
}

export function rangeText([start, end]: LengthRange) {
  if (start === 0 && end === LAST) return '모든 외출 시간'
  if (end === LAST) return `${stopText(start)}부터`
  if (start === 0) return `${stopText(end)}까지`
  return `${stopText(start)}부터 ${stopText(end)}까지`
}

/** 움직인 손잡이가 다른 손잡이를 넘지 못하게 한다. 시작과 끝이 같으면 고를 것이 거의 없어 한 칸은 띄운다. */
export const moveStart = ([, end]: LengthRange, value: number): LengthRange => [Math.min(value, end - 1), end]
export const moveEnd = ([start]: LengthRange, value: number): LengthRange => [start, Math.max(value, start + 1)]

/** 끝까지 연 쪽은 조건을 보내지 않는다. */
export const toMinutes = ([start, end]: LengthRange) => ({
  minMinutes: STOPS[start] || undefined,
  maxMinutes: STOPS[end] ?? undefined,
})
