import type { Actual, Correction, CorrectionResult } from '../types/correction'
import { GRADES } from './report'

export const MAX_CORRECTIONS = 20
export const MAX_MESSAGE = 300
/** 이어지는 말을 알아듣도록 함께 보내는 앞 대화 수 */
export const MAX_HISTORY = 6

export const THANKS = '알려 주셔서 고마워요! 고쳐 주신 내용은 이 아이의 평소를 계산할 때도 쓰여서 다음 분석을 더 정확하게 비교할 수 있어요.'

export const ACTUALS: Record<Actual, { label: string; hint: string; fill: string }> = {
  REST: { label: '편안히 쉼', hint: '눕거나 앉아 있었어요', fill: 'bg-act-rest' },
  MOVE: { label: '돌아다님', hint: '물을 마시거나 놀았어요', fill: 'bg-act-move' },
  PACING: { label: '서성임', hint: '같은 곳을 오갔어요', fill: 'bg-act-pacing' },
  ABSENT: { label: '화면에 없었음', hint: '다른 동물이나 사람이었어요', fill: 'bg-zone-other' },
}

/** 새로 고친 구간을 넣는다. 이미 고친 곳과 겹치면 나중에 알려 준 쪽을 쓰고, 이어지는 같은 모습은 하나로 합친다. */
export function mergeCorrections(items: Correction[], added: Correction[]): Correction[] {
  let all = items
  for (const add of added) {
    all = all.flatMap((c) => {
      if (c.endSec <= add.startSec || c.startSec >= add.endSec) return [c]
      const rest: Correction[] = []
      if (c.startSec < add.startSec) rest.push({ ...c, endSec: add.startSec })
      if (c.endSec > add.endSec) rest.push({ ...c, startSec: add.endSec })
      return rest
    })
    all = [...all, add]
  }
  return [...all]
    .sort((a, b) => a.startSec - b.startSec)
    .reduce<Correction[]>((out, c) => {
      const last = out.at(-1)
      if (last && last.endSec === c.startSec && last.actual === c.actual) out[out.length - 1] = { ...last, endSec: c.endSec }
      else out.push(c)
      return out
    }, [])
}

/** 고칠 수 없는 구간이면 이유, 괜찮으면 빈 문자열 */
export function rangeError(startSec: number, endSec: number, durationSec: number) {
  if (startSec >= durationSec || endSec > durationSec) return '영상 길이를 넘었어요'
  return startSec >= endSec ? '끝나는 때가 시작보다 늦어야 해요' : ''
}

/** 고치기 전과 뒤의 점수를 말로 옮긴다. */
export function resultText({ before, after }: Pick<CorrectionResult, 'before' | 'after'>) {
  if (after.anxietyIndex === null) return before.anxietyIndex === null ? '아직 점수를 낼 만큼 행동이 보이지 않아요.' : '점수를 낼 만큼 행동이 보이지 않아 판단 불가로 바뀌었어요.'
  if (before.anxietyIndex === null) return `불안지수가 ${after.anxietyIndex}점으로 나왔어요.`
  if (before.anxietyIndex === after.anxietyIndex) return `다시 계산했고, 불안지수는 ${after.anxietyIndex}점 그대로예요.`
  const grade = before.grade === after.grade ? '' : ` 등급은 ${GRADES[before.grade].label}에서 ${GRADES[after.grade].label}${after.grade === 'MILD' ? '로' : '으로'} 바뀌었어요.`
  return `불안지수가 ${before.anxietyIndex}점에서 ${after.anxietyIndex}점으로 바뀌었어요.${grade}`
}
