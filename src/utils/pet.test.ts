import { describe, expect, it } from 'vitest'
import { petErrors, petName, petRows, petValues, toPetForm } from './pet'

const pets = [{ petId: 1, name: '보리' }]

describe('N008 E001 반려견 이름 찾기', () => {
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
  const empty = { name: '', breed: '', birthDate: '', weightKg: '', neutered: null }

  it('저장된 값이 없으면 빈 칸으로, 있으면 그 값으로 폼을 채운다', () => {
    expect(toPetForm({ name: '보리' })).toEqual({ ...empty, name: '보리' })
    expect(toPetForm({ name: '보리', breed: '말티즈', birthDate: '2024-03-01', weightKg: 3.5, neutered: false })).toEqual({
      name: '보리', breed: '말티즈', birthDate: '2024-03-01', weightKg: '3.5', neutered: false,
    })
  })
  it('이름은 1~20자, 몸무게는 0.1~100kg', () => {
    expect(petErrors({ ...empty, name: '보리' })).toEqual({ name: '', breed: '', weightKg: '' })
    expect(petErrors(empty).name).not.toBe('')
    expect(petErrors({ ...empty, name: '가'.repeat(21) }).name).not.toBe('')
    expect(petErrors({ ...empty, name: '보리', weightKg: '101' }).weightKg).not.toBe('')
  })
  it('견종은 50자까지', () => {
    expect(petErrors({ ...empty, name: '보리', breed: '가'.repeat(50) }).breed).toBe('')
    expect(petErrors({ ...empty, name: '보리', breed: '가'.repeat(51) }).breed).not.toBe('')
  })
  it('비운 선택 값은 null이다', () => {
    expect(petValues({ ...empty, name: ' 보리 ', breed: '  ' })).toEqual({ name: '보리', breed: null, birthDate: null, weightKg: null, neutered: null })
  })
  it('상세에서 없는 값은 입력 안 함으로 보여 준다', () => {
    expect(petRows({ name: '보리' }).map((r) => r.value)).toEqual(['입력 안 함', '입력 안 함', '입력 안 함', '입력 안 함'])
    expect(petRows({ breed: '말티즈', birthDate: '2024-03-01', weightKg: 3.5, neutered: false }).map((r) => r.value)).toEqual(['말티즈', '2024-03-01', '3.5kg', '안 했어요'])
  })
})
