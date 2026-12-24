import type { Grade } from './report'

/** 보호자가 알려 준 실제 모습. ABSENT는 화면에 없었거나 다른 동물·사람인 경우 */
export type Actual = 'REST' | 'MOVE' | 'PACING' | 'ABSENT'

/** 분석을 바로잡은 구간(초). 끝은 포함하지 않는다. */
export interface Correction {
  startSec: number
  endSec: number
  actual: Actual
}

export interface Corrections {
  items: Correction[]
  durationSec: number
  /** AI와 이야기하기를 쓸 수 있는지 */
  chatAvailable: boolean
}

export interface Score {
  grade: Grade
  anxietyIndex: number | null
}

export interface CorrectionResult {
  items: Correction[]
  before: Score
  after: Score
}

export interface ChatTurn {
  role: 'USER' | 'ASSISTANT'
  text: string
}

export interface ChatReply {
  reply: string
  /** 고치자고 제안하는 구간. 보호자가 확인하기 전에는 저장되지 않는다 */
  corrections: Correction[]
}
