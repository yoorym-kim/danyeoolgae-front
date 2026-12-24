import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Icon from '../components/common/Icon'
import PetTag from '../components/pets/PetTag'
import { useAllPets } from '../hooks/usePets'
import { useNotifications, useReadAllNotifications, useReadNotification, useUnreadCount } from '../hooks/useNotifications'
import type { Notification, NotificationFilter } from '../types/notification'
import { DISCLAIMER, kindOf, KINDS, messageOf } from '../utils/notification'
import { ROUTES } from '../constants'
import { petOf } from '../utils/pet'
import { sessionPath } from '../utils/tracks'
import { dateTime } from '../utils/report'
import Loading from '../components/common/Loading'

const PAGE_SIZE = 20
const pager = 'btn-small'
const select = 'field mt-2.5'

export default function NotificationsPage() {
  const navigate = useNavigate()
  const [type, setType] = useState('')
  const [status, setStatus] = useState<NotificationFilter['status']>('')
  const [page, setPage] = useState(0)
  const { data, error, isPlaceholderData } = useNotifications({ type, status, page, size: PAGE_SIZE })
  const read = useReadNotification()
  const readAll = useReadAllNotifications()
  const { data: unread } = useUnreadCount()
  const pets = useAllPets()
  const pages = Math.max(1, Math.ceil((data?.totalElements ?? 0) / PAGE_SIZE))

  const open = (n: Notification) => {
    // 읽음 처리에 실패해도 리포트는 볼 수 있어야 하므로 기다리지 않는다.
    if (!n.read) read.mutate(n.notificationId)
    if (n.sessionId != null) navigate(sessionPath(n.sessionId, n.petId))
    else if (n.type === 'DAILY_DIGEST') navigate(ROUTES.sessions)
  }

  return (
    <main className="mx-auto max-w-md space-y-5 p-5 lg:max-w-[1100px] lg:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3 lg:pr-16">
        <h1 className="title">알림</h1>
        <button type="button" onClick={() => readAll.mutate()} disabled={!unread || readAll.isPending} className="btn-small gap-1.5">
          <Icon name="check" className="size-5" />
          {unread ? `${unread}개 모두 읽음` : '모두 읽었어요'}
        </button>
      </div>
      {readAll.error && <p role="alert" className="text-sm text-danger">{readAll.error.message}</p>}

      <div className="grid grid-cols-2 gap-4 lg:max-w-md">
        <label className="text-sm font-medium text-ink">
          종류
          <select value={type} onChange={(e) => { setType(e.target.value); setPage(0) }} className={select}>
            <option value="">전체</option>
            {Object.entries(KINDS).map(([value, kind]) => (
              <option key={value} value={value}>{kind.label}</option>
            ))}
          </select>
        </label>
        <label className="text-sm font-medium text-ink">
          읽음
          <select value={status} onChange={(e) => { setStatus(e.target.value as NotificationFilter['status']); setPage(0) }} className={select}>
            <option value="">전체</option>
            <option value="UNREAD">읽지 않음</option>
            <option value="READ">읽음</option>
          </select>
        </label>
      </div>

      {error && <p role="alert" className="text-sm text-danger">{error.message}</p>}
      {!data && !error && <Loading />}
      {data && !data.items.length && <p className="text-muted">알림이 없어요.</p>}

      <ul className="space-y-3">
        {data?.items.map((n) => {
          const kind = kindOf(n.type)
          return (
            <li key={n.notificationId}>
              <button type="button" onClick={() => open(n)} className={`card w-full space-y-1 px-5 py-4 text-left card-link ${n.read ? 'bg-white/30' : ''}`}>
                <span className="flex justify-between gap-2">
                  <span className="font-semibold">
                    <span aria-hidden="true">{kind.symbol} </span>
                    {kind.label}
                  </span>
                  <span className={`flex shrink-0 items-center gap-1.5 text-xs ${n.read ? 'text-muted' : 'font-semibold'}`}>
                    {!n.read && <span aria-hidden="true" className="size-2 rounded-full bg-violet" />}
                    {n.read ? '읽음' : '읽지 않음'}
                  </span>
                </span>
                <span className="block text-sm"><PetTag pet={petOf(pets.data, n.petId)} /> {messageOf(n)}</span>
                <span className="block text-xs text-muted">{dateTime(n.createdAt)}</span>
                {kind.disclaimer && <span className="block text-xs text-muted">{DISCLAIMER}</span>}
              </button>
            </li>
          )
        })}
      </ul>

      {pages > 1 && (
        <nav className="flex items-center justify-between">
          <button type="button" onClick={() => setPage(page - 1)} disabled={page === 0} className={pager}>이전</button>
          <span className="text-sm text-muted">{page + 1} / {pages}</span>
          <button type="button" onClick={() => setPage(page + 1)} disabled={isPlaceholderData || page + 1 >= pages} className={pager}>다음</button>
        </nav>
      )}
    </main>
  )
}
