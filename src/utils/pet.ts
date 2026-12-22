import type { PetProfile } from '../types/pet'
import { toKst } from './kst'

export const petOf = <T extends Partial<PetProfile>>(pets: T[] | undefined, petId: number | null | undefined) =>
  petId == null ? undefined : pets?.find((p) => p.petId === petId)

/** 모르는 petId면 이름을 비운다. */
export const petName = (pets: Partial<PetProfile>[] | undefined, petId: number | null | undefined) => petOf(pets, petId)?.name

export interface PetFormValues {
  name: string
  breed: string
  birthDate: string
  weightKg: string
  /** null은 입력 안 함 */
  neutered: boolean | null
}

export const toPetForm = ({ name, breed, birthDate, weightKg, neutered }: Partial<PetProfile>): PetFormValues => ({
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

export function petRows({ breed, birthDate, weightKg, neutered }: Partial<PetProfile>) {
  const none = '입력 안 함'
  return [
    { label: '견종', value: breed || none },
    { label: '생일', value: birthDate || none },
    { label: '몸무게', value: weightKg == null ? none : `${weightKg}kg` },
    { label: '중성화', value: neutered == null ? none : neutered ? '했어요' : '안 했어요' },
  ]
}

/** 만 나이. 생일이 지나야 한 살이 는다. */
const fullYears = (birthDate: string, today: string) =>
  Number(today.slice(0, 4)) - Number(birthDate.slice(0, 4)) - (today.slice(5) < birthDate.slice(5) ? 1 : 0)

/** 프로필 카드에 한 줄로 적는 소개. 모르는 값은 뺀다. */
export const petIntro = ({ breed, birthDate, ageYears, weightKg }: Partial<PetProfile>, today = toKst(Date.now()).slice(0, 10)) => {
  const age = birthDate ? fullYears(birthDate, today) : ageYears
  return [breed, age == null ? null : age < 1 ? '1살 미만' : `${age}살`, weightKg == null ? null : `${weightKg}kg`].filter(Boolean).join(' · ')
}

/** 견종을 고르기 쉽게 보여 주는 목록. 다른 견종도 직접 적을 수 있다. */
export const BREEDS = ['말티즈', '푸들', '포메라니안', '비숑 프리제', '시츄', '치와와', '요크셔테리어', '닥스훈트', '웰시코기', '시바견', '진돗개', '비글', '리트리버', '보더콜리', '말티푸', '믹스견']

export interface BreedLook {
  ears: 'up' | 'down' | 'curly'
  fur: string
  accent: string
}

// 사진이 없을 때 보여 주는 얼굴. 견종 이름에 들어 있는 말로 고른다.
const LOOKS: [RegExp, BreedLook][] = [
  [/푸들|비숑|말티푸|코카푸|베들링턴/, { ears: 'curly', fur: '#e8c9a4', accent: '#d2a878' }],
  [/말티즈|시츄|하바니즈/, { ears: 'down', fur: '#fff6ea', accent: '#e6d3bd' }],
  [/포메|스피츠|사모예드/, { ears: 'up', fur: '#f6d3a5', accent: '#e2ab6b' }],
  [/시바|코기|진돗|진도|치와와|셰퍼드|아키타/, { ears: 'up', fur: '#f0c48f', accent: '#cf9150' }],
  [/허스키|말라뮤트|보더|프렌치|불도그|불독|보스턴/, { ears: 'up', fur: '#e6e0ea', accent: '#8d8296' }],
  [/비글|닥스|코카|바셋/, { ears: 'down', fur: '#f3dcc0', accent: '#96603f' }],
  [/리트리버|래브라도|골든/, { ears: 'down', fur: '#f2d5a3', accent: '#d6a55c' }],
  [/요크|슈나우저|테리어/, { ears: 'up', fur: '#e2c7ab', accent: '#8f7464' }],
]
const DEFAULT_LOOK: BreedLook = { ears: 'down', fur: '#f3dcc0', accent: '#b98a62' }

export const breedLook = (breed: string | null | undefined): BreedLook => LOOKS.find(([words]) => words.test(breed ?? ''))?.[1] ?? DEFAULT_LOOK
