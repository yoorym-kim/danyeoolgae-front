import type { CreatePetRequest, PetInsight, PetProfile } from '../types/pet'
import type { IconName } from '../components/common/Icon'
import { toKst } from './kst'
import { duration } from './report'

export const petOf = <T extends Partial<PetProfile>>(pets: T[] | undefined, petId: number | null | undefined) =>
  petId == null ? undefined : pets?.find((p) => p.petId === petId)

/** 모르는 petId면 이름을 비운다. */
export const petName = (pets: Partial<PetProfile>[] | undefined, petId: number | null | undefined) => petOf(pets, petId)?.name

export type Species = 'DOG' | 'CAT'

export const SPECIES = [{ value: 'DOG', label: '강아지' }, { value: 'CAT', label: '고양이' }] as const

export interface PetFormValues {
  species: Species
  name: string
  breed: string
  birthDate: string
  weightKg: string
  /** null은 입력 안 함 */
  neutered: boolean | null
  /** 빈 글자는 아직 고르지 않음 */
  sex: '' | 'MALE' | 'FEMALE'
}

export const EMPTY_PET: PetFormValues = { species: 'DOG', name: '', breed: '', birthDate: '', weightKg: '', neutered: false, sex: '' }

export const SEXES = [{ value: 'MALE', label: '남자아이' }, { value: 'FEMALE', label: '여자아이' }] as const

export const toPetForm = ({ species, name, breed, birthDate, weightKg, neutered, sex }: Partial<PetProfile>): PetFormValues => ({
  species: species === 'CAT' ? 'CAT' : 'DOG',
  name: name ?? '',
  breed: breed ?? '',
  birthDate: birthDate ?? '',
  weightKg: weightKg == null ? '' : String(weightKg),
  neutered: neutered ?? null,
  sex: sex ?? '',
})

/** 백엔드 규칙과 같다. 띄어쓰기는 받고 기호와 이모지는 받지 않는다. */
const NAME_PATTERN = /^[가-힣a-zA-Z0-9 ]+$/

/** 숫자만 쳐도 2021-03-05처럼 줄을 넣어 준다. */
export function birthInput(value: string) {
  const d = value.replace(/\D/g, '').slice(0, 8)
  return [d.slice(0, 4), d.slice(4, 6), d.slice(6)].filter(Boolean).join('-')
}

/** 있는 날짜이고 오늘까지인지 */
function validBirthDate(value: string, today: string) {
  const at = Date.parse(`${value}T00:00:00Z`)
  return /^\d{4}-\d\d-\d\d$/.test(value) && !Number.isNaN(at) && new Date(at).toISOString().startsWith(value) && value >= '1980-01-01' && value <= today
}

/** 소수점 둘째 자리까지만 받는다. */
export const isWeightInput = (value: string) => /^\d{0,3}(\.\d{0,2})?$/.test(value)

/** 3.00은 3으로, 3.50은 3.5로 줄인다. */
export const trimWeight = (value: string) => (/\d/.test(value) ? String(Number(value)) : '')

/** savedName은 지금 저장된 이름. 글자 규칙이 생기기 전에 지었어도 그대로 두면 받는다. */
export function petErrors({ name, breed, birthDate, weightKg, sex }: PetFormValues, savedName = '', today = toKst(Date.now()).slice(0, 10)) {
  const weight = weightKg ? Number(weightKg) : undefined
  return {
    name: !name.trim() || name.length > 20 ? '이름을 1~20자로 입력해 주세요' : name !== savedName && !NAME_PATTERN.test(name) ? '이름은 한글, 영문, 숫자로만 지어 주세요' : '',
    sex: sex ? '' : '성별을 골라 주세요',
    breed: breed.trim().length <= 50 ? '' : '품종은 50자까지 입력해 주세요',
    birthDate: !birthDate || validBirthDate(birthDate, today) ? '' : '생일을 2021-03-05처럼 숫자 8자리로 입력해 주세요',
    weightKg: weight === undefined || (weight >= 0.1 && weight <= 100) ? '' : '몸무게는 0.1~100kg 사이로 입력해 주세요',
  }
}

/** 저장할 값. 비운 선택 값은 null이다. 종은 등록할 때만 정하므로 넣지 않는다. */
export const petValues = ({ name, breed, birthDate, weightKg, neutered, sex }: PetFormValues) => ({
  name: name.trim(),
  breed: breed.trim() || null,
  birthDate: birthDate || null,
  weightKg: weightKg ? Number(weightKg) : null,
  neutered,
  sex: sex || null,
})

/** 등록 API는 비운 값을 보내지 않는다. */
export const toCreate = ({ name, breed, birthDate, weightKg, neutered, sex }: ReturnType<typeof petValues>, species: Species): CreatePetRequest => ({
  name,
  species,
  breed: breed ?? undefined,
  birthDate: birthDate ?? undefined,
  weightKg: weightKg ?? undefined,
  neutered: neutered ?? false,
  sex: sex ?? undefined,
})

export function petRows({ species, breed, birthDate, weightKg, neutered, sex }: Partial<PetProfile>) {
  const none = '입력 안 함'
  return [
    { label: '종류', value: species === 'CAT' ? '고양이' : '강아지' },
    { label: breedLabel(species), value: breed || none },
    { label: '성별', value: SEXES.find((s) => s.value === sex)?.label ?? none },
    { label: '생일', value: birthDate || none },
    { label: '몸무게', value: weightKg == null ? none : `${weightKg}kg` },
    { label: '중성화', value: neutered == null ? none : neutered ? '했어요' : '안 했어요' },
  ]
}

/** 만 나이. 생일이 지나야 한 살이 는다. */
const fullYears = (birthDate: string, today: string) =>
  Number(today.slice(0, 4)) - Number(birthDate.slice(0, 4)) - (today.slice(5) < birthDate.slice(5) ? 1 : 0)

/** 소개에 쓰는 값들. 모르는 값은 뺀다. */
export const petFacts = ({ breed, birthDate, ageYears, weightKg }: Partial<PetProfile>, today = toKst(Date.now()).slice(0, 10)) => {
  const age = birthDate ? fullYears(birthDate, today) : ageYears
  return [breed, age == null ? null : age < 1 ? '1살 미만' : `${age}살`, weightKg == null ? null : `${weightKg}kg`].filter((v): v is string => !!v)
}

/** 한 줄로 적는 소개 */
export const petIntro = (pet: Partial<PetProfile>, today?: string) => petFacts(pet, today).join(' · ')

/** 이보다 기록이 적으면 어떤 편이라고 말하지 않는다(제안값). */
const ENOUGH_SESSIONS = 3

/** 최근 외출 요약을 말로 옮긴다. 모르는 값은 뺀다. */
export function insightRows({ sessions, stableRatio, avgCalmAfterSec, favoriteZone }: PetInsight) {
  const mood =
    sessions < ENOUGH_SESSIONS || stableRatio === null ? '아직 알아가는 중이에요'
    : stableRatio >= 0.7 ? '대체로 편안하게 기다려요'
    : stableRatio >= 0.4 ? '편안한 날과 불안한 날이 섞여 있어요'
    : '불안 신호를 보인 날이 많아요'
  const rows: { icon: IconName; text: string }[] = [{ icon: 'pet', text: mood }]
  if (avgCalmAfterSec !== null) rows.push({ icon: 'moon', text: avgCalmAfterSec < 60 ? '나가면 곧 안정돼요' : `평균 ${duration(Math.round(avgCalmAfterSec / 60) * 60)} 뒤 안정돼요` })
  if (favoriteZone !== null) rows.push({ icon: 'zone', text: `가장 오래 머문 곳은 ${favoriteZone}` })
  return rows
}

/** 처음 등록을 마친 가족에게 건네는 짧은 인사 */
export function familyGreeting(pets: { name: string; species?: string }[]) {
  if (pets.length < 2) return pets.length ? `반가워요, ${pets[0].name}!` : ''
  const cats = pets.filter((p) => p.species === 'CAT').length
  if (!cats) return '다견 가정이네요! 모두 반가워요.'
  return cats === pets.length ? '다묘 가정이네요! 모두 반가워요.' : '강아지와 고양이가 함께 사는 집이네요! 모두 반가워요.'
}

/** 견종을 고르기 쉽게 보여 주는 목록. 다른 견종도 직접 적을 수 있다. */
export const BREEDS = ['말티즈', '푸들', '포메라니안', '비숑 프리제', '시츄', '치와와', '요크셔테리어', '닥스훈트', '웰시코기', '시바견', '진돗개', '비글', '리트리버', '보더콜리', '말티푸', '믹스견']

export const CAT_BREEDS = ['코리안 숏헤어', '페르시안', '러시안 블루', '브리티시 숏헤어', '스코티시 폴드', '먼치킨', '랙돌', '샴', '뱅갈', '터키시 앙고라', '노르웨이 숲', '메인쿤', '아비시니안', '믹스묘']

export const breedsOf = (species: Species) => (species === 'CAT' ? CAT_BREEDS : BREEDS)

/** 견종은 개에게만 쓰는 말이다. */
export const breedLabel = (species: string | undefined) => (species === 'CAT' ? '품종' : '견종')

export type BreedLook = 'beagle' | 'golden' | 'husky' | 'maltese' | 'mix' | 'pom' | 'poodle' | 'shiba' | 'yorkie'

// 사진이 없을 때 보여 주는 캐릭터 얼굴. 견종 이름에 들어 있는 말로 고른다.
const LOOKS: [RegExp, BreedLook][] = [
  [/푸들|비숑|말티푸|코카푸|베들링턴/, 'poodle'],
  [/말티즈|시츄|하바니즈/, 'maltese'],
  [/포메|스피츠|사모예드/, 'pom'],
  [/시바|코기|진돗|진도|치와와|셰퍼드|아키타/, 'shiba'],
  [/허스키|말라뮤트|보더|프렌치|불도그|불독|보스턴/, 'husky'],
  [/비글|닥스|코카|바셋/, 'beagle'],
  [/리트리버|래브라도|골든/, 'golden'],
  [/요크|슈나우저|테리어/, 'yorkie'],
]

export const breedLook = (breed: string | null | undefined): BreedLook => LOOKS.find(([words]) => words.test(breed ?? ''))?.[1] ?? 'mix'

/** 종까지 본 얼굴. 고양이는 품종을 나누지 않는다. */
export const petLook = ({ species, breed }: Partial<Pick<PetProfile, 'species' | 'breed'>>) => (species === 'CAT' ? 'cat' : breedLook(breed))
