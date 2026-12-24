import type { components } from './openapi'

// 백엔드 OpenAPI(`npm run gen:api`)에서 생성한 타입을 그대로 쓴다.
export type CreatePetRequest = components['schemas']['CreatePetRequest']
export type PetProfile = components['schemas']['PetProfile']
export type PetInsight = components['schemas']['PetInsight']
export type OutingSuggestion = components['schemas']['OutingSuggestion']
export type TrainingRule = components['schemas']['TrainingRule']
export type TrainingRuleRequest = components['schemas']['TrainingRuleRequest']
/** 이름표와 얼굴을 그리는 데 필요한 값 */
export type PetFace = Pick<PetProfile, 'name'> & Partial<Pick<PetProfile, 'species' | 'breed' | 'photoUrl'>>

type Update = components['schemas']['UpdatePetRequest']
// PATCH는 선택 값을 null로 보내면 비운다. 생성 타입에는 그 표시가 없어 여기서 더한다.
export type UpdatePetRequest = { name?: string } & { [K in Exclude<keyof Update, 'name'>]?: Update[K] | null }
