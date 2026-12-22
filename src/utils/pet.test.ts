import { describe, expect, it } from 'vitest'
import { petName } from './pet'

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
