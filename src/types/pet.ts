import type { components } from './openapi'

// 백엔드 OpenAPI(`npm run gen:api`)에서 생성한 타입을 그대로 쓴다.
export type CreatePetRequest = components['schemas']['CreatePetRequest']
export type PetSummary = components['schemas']['PetSummary']
export type PetDetail = components['schemas']['PetDetail']
