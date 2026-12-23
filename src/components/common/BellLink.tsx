import type { MouseEvent } from 'react'
import { Link } from 'react-router-dom'
import { ROUTES } from '../../constants'
import Icon from './Icon'

/** 동그란 알림 버튼. 읽지 않은 알림이 있으면 개수를 얹는다. */
export default function BellLink({ unread = 0, current, onClick }: { unread?: number; current: boolean; onClick: (e: MouseEvent) => void }) {
  return (
    <Link
      to={ROUTES.notifications}
      onClick={onClick}
      aria-current={current ? 'page' : undefined}
      className="relative flex size-12 shrink-0 items-center justify-center rounded-full bg-white/60 shadow-soft transition-colors hover:bg-white aria-[current]:bg-ink aria-[current]:text-white"
    >
      <Icon name="bell" />
      <span className="sr-only">알림</span>
      {unread > 0 && (
        <span className="absolute -top-1 -right-1 min-w-6 rounded-full bg-violet-deep px-1.5 py-0.5 text-center text-xs font-bold text-white">
          <span className="sr-only">읽지 않음 </span>
          {unread > 99 ? '99+' : unread}
        </span>
      )}
    </Link>
  )
}
