/** "2026-12" */
export type Month = string

export const monthOf = (day: string): Month => day.slice(0, 7)

export function shiftMonth(month: Month, by: number): Month {
  const [y, m] = month.split('-').map(Number)
  return new Date(Date.UTC(y, m - 1 + by, 1)).toISOString().slice(0, 7)
}

/** 일요일부터 시작하는 달력 칸. 앞의 빈칸은 null이다. */
export function monthDays(month: Month) {
  const [y, m] = month.split('-').map(Number)
  const blanks = new Date(Date.UTC(y, m - 1, 1)).getUTCDay()
  const last = new Date(Date.UTC(y, m, 0)).getUTCDate()
  return [
    ...Array.from({ length: blanks }, () => null),
    ...Array.from({ length: last }, (_, i) => `${month}-${String(i + 1).padStart(2, '0')}`),
  ]
}

/** 첫 번째로 누른 날을 기다리는 중이면 두 날을 잇고, 아니면 그날부터 새로 고른다. */
export function pickDay(start: string | undefined, day: string) {
  if (!start) return { from: day, to: day, start: day }
  return { from: start < day ? start : day, to: start < day ? day : start, start: undefined }
}

/** 하루 평균 불안지수의 등급. 경계는 백엔드 AnxietyScorer와 같다. */
export const gradeByIndex = (index: number) => (index < 35 ? 'STABLE' : index < 60 ? 'MILD' : 'ANXIOUS')
