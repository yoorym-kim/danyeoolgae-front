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
      className="relative flex size-12 shrink-0 items-center justify-center rounded-full text-grape hover:text-ink aria-[current]:text-ink"
    >
      <svg aria-hidden="true" viewBox="0 0 16 16" className="absolute inset-0 size-full" fill="currentColor" shapeRendering="crispEdges">
        <path d="M5 0h6v1h2v1h1v1h1v2h1v6h-1v2h-1v1h-1v1h-2v1H5v-1H3v-1H2v-1H1v-2H0V5h1V3h1V2h1V1h2z" />
      </svg>
      <Icon name="bell" className="relative size-6 text-white" />
      <span className="sr-only">알림</span>
      {unread > 0 && (
        <span className="pixel-clip-sm absolute -top-1 -right-2 bg-butter px-1.5 py-0.5 text-xs font-bold text-ink">
          <span className="sr-only">읽지 않음 </span>
          {unread > 99 ? '99+' : unread}
        </span>
      )}
    </Link>
  )
}
