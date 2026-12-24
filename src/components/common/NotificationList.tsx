import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ROUTES } from '../../constants'
import { useNotifications, useReadAllNotifications, useReadNotification, useUnreadCount } from '../../hooks/useNotifications'
import { useAllPets } from '../../hooks/usePets'
import type { Notification, NotificationFilter } from '../../types/notification'
import { canLeave } from '../../utils/layout'
import { agoText, DISCLAIMER, kindOf, KINDS, messageOf, outingText } from '../../utils/notification'
import { petOf } from '../../utils/pet'
import { gradeOf } from '../../utils/report'
import { sessionPath } from '../../utils/tracks'
import PetTag from '../pets/PetTag'
import Icon from './Icon'
import Loading from './Loading'

const PAGE_SIZE = 20
const MAX = 100 // 서버가 한 번에 주는 가장 많은 수

function Item({ item: n, onOpen }: { item: Notification; onOpen: () => void }) {
  const pets = useAllPets().data
  const kind = kindOf(n.type)
  const outing = outingText(n)
  return (
    <button type="button" onClick={onOpen} className={`block w-full space-y-1.5 rounded-2xl px-4 py-3.5 text-left transition-colors hover:bg-lilac ${n.read ? '' : 'bg-lilac/70'}`}>
      <span className="flex items-baseline justify-between gap-2">
        <span className="font-bold"><span aria-hidden="true">{kind.symbol} </span>{kind.label}</span>
        <span className="flex shrink-0 items-center gap-1.5 text-xs text-muted">
          {!n.read && <><span aria-hidden="true" className="size-2 rounded-full bg-violet" /><span className="sr-only">읽지 않음</span></>}
          {agoText(n.createdAt)}
        </span>
      </span>
      {n.pets.length > 0 && (
        <span className="flex flex-wrap gap-x-3 gap-y-1.5">
          {n.pets.map((p) => {
            const grade = n.type === 'ANALYSIS_DONE' ? gradeOf(p.grade) : null
            return (
              <span key={p.petId} className="inline-flex max-w-full items-center gap-1.5">
                <PetTag pet={petOf(pets, p.petId) ?? { name: p.name }} />
                {grade && <span className={`tag px-2 py-0.5 text-xs ${grade.className}`}><span aria-hidden="true">{grade.symbol}</span>{grade.label}</span>}
              </span>
            )
          })}
        </span>
      )}
      {outing && <span className="block text-sm font-semibold">{outing}</span>}
      <span className="block text-sm">{messageOf(n)}</span>
      {kind.disclaimer && <span className="block text-xs text-muted">{DISCLAIMER}</span>}
    </button>
  )
}

/** 알림 창의 내용 */
export default function NotificationList({ onClose }: { onClose: () => void }) {
  const navigate = useNavigate()
  const [filter, setFilter] = useState<Pick<NotificationFilter, 'type' | 'status'>>({ type: '', status: '' })
  const [size, setSize] = useState(PAGE_SIZE)
  const { data, error, isPlaceholderData } = useNotifications({ ...filter, page: 0, size })
  const read = useReadNotification()
  const readAll = useReadAllNotifications()
  const { data: unread } = useUnreadCount()
  const choose = (next: Partial<typeof filter>) => {
    setFilter({ ...filter, ...next })
    setSize(PAGE_SIZE)
  }
  const open = (n: Notification) => {
    const to = n.sessionId != null ? sessionPath(n.sessionId, n.petId) : n.type === 'DAILY_DIGEST' ? ROUTES.sessions : null
    if (to && !canLeave()) return
    // 읽음 처리에 실패해도 리포트는 볼 수 있어야 하므로 기다리지 않는다.
    if (!n.read) read.mutate(n.notificationId)
    if (!to) return
    onClose()
    navigate(to)
  }
  return (
    <div className="space-y-3 p-4">
      <div className="flex items-center justify-between gap-3 pl-1">
        <h2 className="heading">알림</h2>
        <button type="button" onClick={() => readAll.mutate()} disabled={!unread || readAll.isPending} className="btn-small gap-1.5 px-3">
          <Icon name="check" className="size-4.5" />
          {unread ? `${unread}개 모두 읽음` : '모두 읽었어요'}
        </button>
      </div>
      <div className="grid grid-cols-2 gap-2.5">
        <select aria-label="알림 종류" value={filter.type} onChange={(e) => choose({ type: e.target.value })} className="field min-h-11 py-2 text-sm">
          <option value="">모든 종류</option>
          {Object.entries(KINDS).map(([value, kind]) => <option key={value} value={value}>{kind.label}</option>)}
        </select>
        <select aria-label="읽음 여부" value={filter.status} onChange={(e) => choose({ status: e.target.value as NotificationFilter['status'] })} className="field min-h-11 py-2 text-sm">
          <option value="">전체</option>
          <option value="UNREAD">읽지 않음</option>
          <option value="READ">읽음</option>
        </select>
      </div>
      {(readAll.error ?? error) && <p role="alert" className="text-sm text-danger">{(readAll.error ?? error)!.message}</p>}
      {!data && !error && <Loading />}
      {data && !data.items.length && <p className="py-6 text-center text-sm text-muted">알림이 없어요.</p>}
      <ul className={`space-y-1.5 ${isPlaceholderData ? 'opacity-60' : ''}`}>
        {data?.items.map((n) => <li key={n.notificationId}><Item item={n} onOpen={() => open(n)} /></li>)}
      </ul>
      {data && data.totalElements > data.items.length && size < MAX && (
        <button type="button" onClick={() => setSize(size + PAGE_SIZE)} disabled={isPlaceholderData} className="btn-small w-full">지난 알림 더 보기</button>
      )}
    </div>
  )
}
