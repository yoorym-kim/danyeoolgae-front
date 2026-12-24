import { describe, expect, it } from 'vitest'
import { dropInvite, hasOtherOwner, keepInvite, keptInvite, memberName } from './invite'

describe('초대', () => {
  it('로그인하고 돌아올 때까지 초대를 기억한다', () => {
    const map = new Map<string, string>()
    const storage = { getItem: (k: string) => map.get(k) ?? null, setItem: (k: string, v: string) => void map.set(k, v), removeItem: (k: string) => void map.delete(k) }
    expect(keptInvite(storage)).toBeNull()
    keepInvite('abc', storage)
    expect(keptInvite(storage)).toBe('abc')
    dropInvite(storage)
    expect(keptInvite(storage)).toBeNull()
  })

  it('다른 소유자가 있어야 나갈 수 있다', () => {
    const me = { userId: 1, nickname: '준호', role: 'OWNER' as const }
    expect(hasOtherOwner([me, { userId: 2, nickname: '서연', role: 'MEMBER' }], 1)).toBe(false)
    expect(hasOtherOwner([me, { userId: 2, nickname: '서연', role: 'OWNER' }], 1)).toBe(true)
  })

  it('닉네임이 없는 가족도 이름 자리를 채운다', () => {
    expect(memberName({ nickname: null })).toBe('이름을 정하지 않은 가족')
  })
})
