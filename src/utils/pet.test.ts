import { describe, expect, it } from 'vitest'
import { birthInput, breedLabel, breedLook, breedsOf, familyGreeting, insightRows, isWeightInput, petErrors, petIntro, petLook, petName, petRows, petValues, toCreate, toPetForm, trimWeight } from './pet'

const pets = [{ petId: 1, name: '보리' }]

describe('N008 E001 반려동물 이름 찾기', () => {
  it('petId가 같은 아이의 이름을 돌려준다', () => {
    expect(petName(pets, 1)).toBe('보리')
  })
  it('petId가 null이거나 목록에 없거나 목록을 아직 못 받았으면 비운다', () => {
    expect(petName(pets, null)).toBeUndefined()
    expect(petName(pets, 2)).toBeUndefined()
    expect(petName(undefined, 1)).toBeUndefined()
  })
  it('petId가 null이면 petId 없는 항목과 맞추지 않는다', () => {
    expect(petName([{ name: '이름만' }], null)).toBeUndefined()
    expect(petName([{ name: '이름만' }], undefined)).toBeUndefined()
  })
})

describe('P001 P003 등록과 수정이 함께 쓰는 입력', () => {
  const empty = { species: 'DOG' as const, name: '', breed: '', birthDate: '', weightKg: '', neutered: null, sex: '' as const }

  it('저장된 값이 없으면 빈 칸으로, 있으면 그 값으로 폼을 채운다', () => {
    expect(toPetForm({ name: '보리' })).toEqual({ ...empty, name: '보리' })
    expect(toPetForm({ name: '보리', breed: '말티즈', birthDate: '2024-03-01', weightKg: 3.5, neutered: false, sex: 'MALE' })).toEqual({
      species: 'DOG', name: '보리', breed: '말티즈', birthDate: '2024-03-01', weightKg: '3.5', neutered: false, sex: 'MALE',
    })
  })
  it('이름은 1~20자, 몸무게는 0.1~100kg', () => {
    expect(petErrors({ ...empty, name: '보리' })).toEqual({ name: '', sex: '성별을 골라 주세요', breed: '', birthDate: '', weightKg: '' })
    expect(petErrors(empty).name).not.toBe('')
    expect(petErrors({ ...empty, name: '가'.repeat(21) }).name).not.toBe('')
    expect(petErrors({ ...empty, name: '보리', weightKg: '101' }).weightKg).not.toBe('')
    const birth = (birthDate: string) => petErrors({ ...empty, birthDate }, '', '2026-12-24').birthDate
    expect(['2021-03-05', '2024-02-29', '2026-12-24', ''].map(birth)).toEqual(['', '', '', ''])
    for (const wrong of ['2021-03', '2023-02-29', '2021-13-01', '2026-12-25', '0021-03-05']) expect(birth(wrong)).not.toBe('')
  })
  it('이름은 한글, 영문, 숫자, 띄어쓰기만 받고, 이미 저장된 이름은 그대로 둘 수 있다', () => {
    for (const name of ['보리', 'Coco 2']) expect(petErrors({ ...empty, name }).name).toBe('')
    for (const name of ['보리♥', '<b>', '초코!']) expect(petErrors({ ...empty, name }).name).not.toBe('')
    expect(petErrors({ ...empty, name: '보리♥' }, '보리♥').name).toBe('')
  })
  it('등록할 때 비운 값은 보내지 않는다', () => {
    expect(toCreate(petValues({ ...empty, name: '보리', sex: 'MALE' }), 'DOG')).toEqual({ name: '보리', species: 'DOG', neutered: false, sex: 'MALE' })
  })
  it('고양이는 종과 품종 목록, 이름표가 다르고, 고칠 때는 종을 보내지 않는다', () => {
    const cat = toPetForm({ species: 'CAT', name: '나비' })
    expect(cat.species).toBe('CAT')
    expect(toCreate(petValues(cat), cat.species).species).toBe('CAT')
    expect(petValues(cat)).not.toHaveProperty('species')
    expect([breedLabel('CAT'), breedLabel('DOG')]).toEqual(['품종', '견종'])
    expect(breedsOf('CAT').filter((b) => breedsOf('DOG').includes(b))).toEqual([])
    expect(petRows({ species: 'CAT', breed: '샴' }).slice(0, 2)).toEqual([{ label: '종류', value: '고양이' }, { label: '품종', value: '샴' }])
  })
  it('처음 등록을 마친 가족에 맞춰 인사한다', () => {
    expect(familyGreeting([])).toBe('')
    expect(familyGreeting([{ name: '보리' }])).toContain('보리')
    expect(familyGreeting([{ name: '보리' }, { name: '초코' }])).toContain('다견')
    expect(familyGreeting([{ name: '나비', species: 'CAT' }, { name: '치즈', species: 'CAT' }])).toContain('다묘')
    expect(familyGreeting([{ name: '나비', species: 'CAT' }, { name: '보리', species: 'DOG' }])).toContain('함께')
  })
  it('견종은 50자까지', () => {
    expect(petErrors({ ...empty, name: '보리', breed: '가'.repeat(50) }).breed).toBe('')
    expect(petErrors({ ...empty, name: '보리', breed: '가'.repeat(51) }).breed).not.toBe('')
  })
  it('비운 선택 값은 null이다', () => {
    expect(petValues({ ...empty, name: ' 보리 ', breed: '  ' })).toEqual({ name: '보리', breed: null, birthDate: null, weightKg: null, neutered: null, sex: null })
  })
  it('상세에서 없는 값은 입력 안 함으로 보여 준다', () => {
    expect(petRows({ name: '보리' }).map((r) => r.value)).toEqual(['강아지', '입력 안 함', '입력 안 함', '입력 안 함', '입력 안 함', '입력 안 함'])
    expect(petRows({ breed: '말티즈', birthDate: '2024-03-01', weightKg: 3.5, neutered: false, sex: 'FEMALE' }).map((r) => r.value)).toEqual(['강아지', '말티즈', '여자아이', '2024-03-01', '3.5kg', '안 했어요'])
  })
})

describe('P001 C001 프로필 카드와 품종 얼굴', () => {
  it('아는 값만 한 줄로 소개한다', () => {
    expect(petIntro({ breed: '시바견', ageYears: 5, weightKg: 9.2 })).toBe('시바견 · 5살 · 9.2kg')
    expect(petIntro({ breed: null, ageYears: 0, weightKg: null })).toBe('1살 미만')
    expect(petIntro({})).toBe('')
  })
  it('생일이 있으면 만 나이를 센다', () => {
    expect(petIntro({ birthDate: '2021-04-12' }, '2026-12-22')).toBe('5살')
    expect(petIntro({ birthDate: '2021-12-23' }, '2026-12-22')).toBe('4살')
    expect(petIntro({ birthDate: '2026-03-01' }, '2026-12-22')).toBe('1살 미만')
  })
  it('견종 이름에 들어 있는 말로 얼굴을 고르고, 모르면 기본 얼굴을 쓴다', () => {
    expect(petLook({ species: 'CAT', breed: '푸들' })).toBe('cat')
    expect(petLook({ species: 'DOG', breed: '비글' })).toBe('beagle')
    expect(breedLook('토이 푸들')).toBe('poodle')
    expect(breedLook('시바견')).toBe('shiba')
    expect(breedLook('비글')).toBe('beagle')
    expect(breedLook('처음 듣는 견종')).toBe('mix')
    expect(breedLook(null)).toBe('mix')
  })
})

it('최근 외출 요약을 말로 옮기고 모르는 값은 뺀다', () => {
  const base = { petId: 1, sessions: 5, stableRatio: 0.8, avgCalmAfterSec: 1090, favoriteZone: '러그' }
  expect(insightRows(base).map((r) => r.text)).toEqual(['대체로 편안하게 기다려요', '평균 18분 뒤 안정돼요', '가장 오래 머문 곳은 러그'])
  // 기록이 적으면 성향을 단정하지 않는다
  expect(insightRows({ ...base, sessions: 2, avgCalmAfterSec: null, favoriteZone: null }).map((r) => r.text)).toEqual(['아직 알아가는 중이에요'])
})

describe('입력하는 동안 다듬기', () => {
  it('생일은 숫자만 쳐도 줄을 넣는다', () => {
    expect(['2021', '20210', '202103051', '2021-', '2021.03.05'].map(birthInput)).toEqual(['2021', '2021-0', '2021-03-05', '2021', '2021-03-05'])
  })
  it('몸무게는 소수점 둘째 자리까지 받고 뒤의 0을 뺀다', () => {
    expect(['3', '3.', '3.25', '.5', ''].every(isWeightInput)).toBe(true)
    expect(['3.255', '3,2', '-1', '1e1'].some(isWeightInput)).toBe(false)
    expect(['3.00', '3.50', '3.', '.5', '.', ''].map(trimWeight)).toEqual(['3', '3.5', '3', '0.5', '', ''])
  })
})
