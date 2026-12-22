import type { components } from '../types/openapi'

/** 모르는 petId면 이름을 비운다. */
export const petName = (pets: components['schemas']['PetSummary'][] | undefined, petId: number | null | undefined) =>
  petId == null ? undefined : pets?.find((p) => p.petId === petId)?.name
