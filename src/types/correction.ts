import type { components } from './openapi'

export type Correction = components['schemas']['Correction']
/** 보호자가 알려 준 실제 모습. ABSENT는 화면에 없었거나 다른 동물·사람인 경우 */
export type Actual = Correction['actual']
export type Corrections = components['schemas']['SessionCorrections']
export type CorrectionResult = components['schemas']['Applied']
export type ChatTurn = components['schemas']['ChatTurn']
/** corrections는 고치자는 제안이다. 보호자가 확인하기 전에는 저장되지 않는다 */
export type ChatReply = components['schemas']['Answer']
