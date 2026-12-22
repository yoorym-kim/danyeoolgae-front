import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { listNotifications, readAllNotifications, readNotification } from '../lib/api/notifications'
import type { NotificationFilter } from '../types/notification'

const KEY = 'notifications'

export const useNotifications = (filter: NotificationFilter) =>
  useQuery({ queryKey: [KEY, filter], queryFn: () => listNotifications(filter), placeholderData: keepPreviousData })

/** 읽지 않은 수만 필요하므로 한 건만 받는다. */
export const useUnreadCount = () =>
  useQuery({
    queryKey: [KEY, 'unread'],
    queryFn: () => listNotifications({ status: 'UNREAD', page: 0, size: 1 }),
    select: (page) => page.totalElements,
  })

export function useReadNotification() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: readNotification,
    onSettled: () => qc.invalidateQueries({ queryKey: [KEY] }),
  })
}

export function useReadAllNotifications() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: readAllNotifications,
    onSettled: () => qc.invalidateQueries({ queryKey: [KEY] }),
  })
}
