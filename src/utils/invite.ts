import type { Member } from '../types/household'

export const ROLE_LABEL: Record<Member['role'], string> = { OWNER: '소유자', MEMBER: '구성원' }

const KEY = 'dyg.invite'

type Store = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>

/** 로그인하러 가기 전에 어떤 초대였는지 남긴다. 카카오에 다녀와도 같은 탭이면 이어진다. */
export const keepInvite = (token: string, storage: Store = sessionStorage) => storage.setItem(KEY, token)
export const keptInvite = (storage: Store = sessionStorage) => storage.getItem(KEY)
export const dropInvite = (storage: Store = sessionStorage) => storage.removeItem(KEY)

/** 나 말고 소유자가 있어야 나가거나 구성원이 될 수 있다. */
export const hasOtherOwner = (members: Member[], userId: number) => members.some((m) => m.role === 'OWNER' && m.userId !== userId)

export const memberName = (m: Pick<Member, 'nickname'>) => m.nickname ?? '이름을 정하지 않은 가족'
