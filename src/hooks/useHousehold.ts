import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import * as household from '../lib/api/household'
import type { Member } from '../types/household'
import { useMe } from './useMe'

const KEY = ['household']

export const useHousehold = () => useQuery({ queryKey: KEY, queryFn: household.getHousehold })

/** 삭제와 공유 링크, 초대는 소유자만 할 수 있다. 아직 모르면 false. */
export function useIsOwner() {
  const me = useMe().data
  return useHousehold().data?.members.find((m) => m.userId === me?.userId)?.role === 'OWNER'
}

export const useCreateInvite = () =>
  // 발급한 주소는 화면을 벗어나면 메모리에도 남기지 않는다.
  useMutation({ mutationFn: household.createInvite, gcTime: 0 })

export function useChangeRole(householdId: number) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ userId, role }: Pick<Member, 'userId' | 'role'>) => household.changeRole(householdId, userId, role),
    onSettled: () => qc.invalidateQueries({ queryKey: KEY }),
  })
}

export function useRemoveMember(householdId: number) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (userId: number) => household.removeMember(householdId, userId),
    onSettled: () => qc.invalidateQueries({ queryKey: KEY }),
  })
}

export const useInvite = (token: string) =>
  useQuery({ queryKey: ['invite', token], queryFn: () => household.viewInvite(token), retry: false, gcTime: 0 })

export const useInviteCheck = (token: string, enabled: boolean) =>
  useQuery({ queryKey: ['invite', token, 'check'], queryFn: () => household.checkInvite(token), enabled, retry: false, gcTime: 0 })

export const useAcceptInvite = () => useMutation({ mutationFn: household.acceptInvite })
