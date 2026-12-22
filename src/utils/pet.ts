import type { components } from '../types/openapi'
import type { PetDetail } from '../types/pet'

/** 모르는 petId면 이름을 비운다. */
export const petName = (pets: Partial<components['schemas']['PetSummary']>[] | undefined, petId: number | null | undefined) =>
  petId == null ? undefined : pets?.find((p) => p.petId === petId)?.name

export interface PetFormValues {
  name: string
  breed: string
  birthDate: string
  weightKg: string
  /** null은 입력 안 함 */
  neutered: boolean | null
}

export const toPetForm = ({ name, breed, birthDate, weightKg, neutered }: Partial<PetDetail>): PetFormValues => ({
  name: name ?? '',
  breed: breed ?? '',
  birthDate: birthDate ?? '',
  weightKg: weightKg == null ? '' : String(weightKg),
  neutered: neutered ?? null,
})

export function petErrors({ name, breed, weightKg }: PetFormValues) {
  const weight = weightKg ? Number(weightKg) : undefined
  return {
    name: name.trim() && name.length <= 20 ? '' : '이름을 1~20자로 입력해 주세요',
    breed: breed.trim().length <= 50 ? '' : '견종은 50자까지 입력해 주세요',
    weightKg: weight === undefined || (weight >= 0.1 && weight <= 100) ? '' : '몸무게는 0.1~100kg 사이로 입력해 주세요',
  }
}

/** 저장할 값. 비운 선택 값은 null이다. */
export const petValues = ({ name, breed, birthDate, weightKg, neutered }: PetFormValues) => ({
  name: name.trim(),
  breed: breed.trim() || null,
  birthDate: birthDate || null,
  weightKg: weightKg ? Number(weightKg) : null,
  neutered,
})

export function petRows({ breed, birthDate, weightKg, neutered }: Partial<PetDetail>) {
  const none = '입력 안 함'
  return [
    { label: '견종', value: breed || none },
    { label: '생일', value: birthDate || none },
    { label: '몸무게', value: weightKg == null ? none : `${weightKg}kg` },
    { label: '중성화', value: neutered == null ? none : neutered ? '했어요' : '안 했어요' },
  ]
}
