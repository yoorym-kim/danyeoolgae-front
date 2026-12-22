import { useState } from 'react'
import { generatePath, Link, useNavigate } from 'react-router-dom'
import { ROUTES } from '../constants'
import { usePets } from '../hooks/usePets'
import { useNotifications, useReadNotification } from '../hooks/useNotifications'
import type { Notification, NotificationFilter } from '../types/notification'
import { DISCLAIMER, kindOf, KINDS } from '../utils/notification'
import { petName } from '../utils/pet'
import { dateTime } from '../utils/report'

const PAGE_SIZE = 20
const pager = 'rounded-lg border border-gray-300 px-3 py-2 text-sm disabled:opacity-50'
const select = 'mt-1 w-full rounded-lg border border-gray-300 bg-white px-3 py-2'

export default function NotificationsPage() {
  const navigate = useNavigate()
  const [type, setType] = useState('')
  const [status, setStatus] = useState<NotificationFilter['status']>('')
  const [page, setPage] = useState(0)
  const { data, error, isPlaceholderData } = useNotifications({ type, status, page, size: PAGE_SIZE })
  const read = useReadNotification()
  const pets = usePets()
  const pages = Math.max(1, Math.ceil((data?.totalElements ?? 0) / PAGE_SIZE))

  const open = (n: Notification) => {
    // 읽음 처리에 실패해도 리포트는 볼 수 있어야 하므로 기다리지 않는다.
    if (!n.read) read.mutate(n.notificationId)
    if (n.sessionId != null) navigate(generatePath(ROUTES.session, { sessionId: String(n.sessionId) }))
  }

  return (
    <main className="mx-auto max-w-md space-y-4 p-6">
      <Link to={ROUTES.home} className="text-sm text-gray-500">← 홈</Link>
      <h1 className="text-2xl font-bold">알림</h1>

      <div className="grid grid-cols-2 gap-2">
        <label className="text-sm font-medium text-gray-700">
          종류
          <select value={type} onChange={(e) => { setType(e.target.value); setPage(0) }} className={select}>
            <option value="">전체</option>
            {Object.entries(KINDS).map(([value, kind]) => (
              <option key={value} value={value}>{kind.label}</option>
            ))}
          </select>
        </label>
        <label className="text-sm font-medium text-gray-700">
          읽음
          <select value={status} onChange={(e) => { setStatus(e.target.value as NotificationFilter['status']); setPage(0) }} className={select}>
            <option value="">전체</option>
            <option value="UNREAD">읽지 않음</option>
            <option value="READ">읽음</option>
          </select>
        </label>
      </div>

      {error && <p role="alert" className="text-sm text-red-600">{error.message}</p>}
      {!data && !error && <p className="text-gray-500">불러오는 중…</p>}
      {data && !data.items.length && <p className="text-gray-600">알림이 없어요.</p>}

      <ul className="space-y-2">
        {data?.items.map((n) => {
          const kind = kindOf(n.type)
          const name = petName(pets.data, n.petId)
          return (
            <li key={n.notificationId}>
              <button type="button" onClick={() => open(n)} className={`w-full space-y-1 rounded-lg border px-4 py-3 text-left ${n.read ? 'border-gray-200' : 'border-amber-500 bg-amber-50'}`}>
                <span className="flex justify-between gap-2">
                  <span className="font-semibold">
                    <span aria-hidden="true">{kind.symbol} </span>
                    {kind.label}
                  </span>
                  <span className="text-xs text-gray-600">{n.read ? '읽음' : '읽지 않음'}</span>
                </span>
                <span className="block text-sm">{name && <span className="font-medium">{name} · </span>}{kind.message}</span>
                <span className="block text-xs text-gray-500">{dateTime(n.createdAt)}</span>
                {kind.disclaimer && <span className="block text-xs text-gray-600">{DISCLAIMER}</span>}
              </button>
            </li>
          )
        })}
      </ul>

      {pages > 1 && (
        <nav className="flex items-center justify-between">
          <button type="button" onClick={() => setPage(page - 1)} disabled={page === 0} className={pager}>이전</button>
          <span className="text-sm text-gray-500">{page + 1} / {pages}</span>
          <button type="button" onClick={() => setPage(page + 1)} disabled={isPlaceholderData || page + 1 >= pages} className={pager}>다음</button>
        </nav>
      )}
    </main>
  )
}
