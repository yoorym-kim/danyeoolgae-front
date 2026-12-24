import { useEffect, useRef, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { OPEN_NOTIFICATIONS } from '../../constants'
import { useUnreadCount } from '../../hooks/useNotifications'
import NotificationList from './NotificationList'
import Icon from './Icon'

/** 동그란 알림 단추와 그 아래에 뜨는 창. 단추를 다시 누르거나 바깥을 누르면 닫힌다. */
export default function NotificationBell() {
  const { pathname, state } = useLocation()
  const navigate = useNavigate()
  const { data: unread = 0 } = useUnreadCount()
  const [opened, setOpened] = useState(false)
  const button = useRef<HTMLButtonElement>(null)
  const open = opened || !!(state as Partial<typeof OPEN_NOTIFICATIONS> | null)?.notifications
  const close = () => {
    setOpened(false)
    // 새로고침했을 때 다시 열리지 않게 한다.
    if (state) navigate(pathname, { replace: true, state: null })
  }
  return (
    <>
      <button
        ref={button}
        type="button"
        onClick={() => setOpened(true)}
        aria-haspopup="dialog"
        aria-expanded={open}
        className="relative flex size-12 shrink-0 items-center justify-center rounded-full bg-white/60 shadow-soft transition-colors hover:bg-white aria-expanded:bg-ink aria-expanded:text-white"
      >
        <Icon name="bell" />
        <span className="sr-only">알림</span>
        {unread > 0 && (
          <span className="absolute -top-1 -right-1 min-w-6 rounded-full bg-violet-deep px-1.5 py-0.5 text-center text-xs font-bold text-white">
            <span className="sr-only">읽지 않음 </span>
            {unread > 99 ? '99+' : unread}
          </span>
        )}
      </button>
      {open && <Panel anchor={button} onClose={close} />}
    </>
  )
}

/** 뒤쪽 막기와 Esc는 브라우저의 dialog가 맡는다. 알림 단추도 뒤쪽에 있어 누르면 닫힌다. */
function Panel({ anchor, onClose }: { anchor: React.RefObject<HTMLButtonElement | null>; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const dialog = ref.current!
    const place = () => {
      const { bottom, right } = anchor.current!.getBoundingClientRect()
      dialog.style.top = `${Math.max(bottom, 0) + 10}px`
      dialog.style.right = `${document.documentElement.clientWidth - right}px`
      dialog.style.maxHeight = `calc(100dvh - ${Math.max(bottom, 0) + 26}px)`
    }
    place()
    if (!dialog.open) dialog.showModal()
    window.addEventListener('resize', place)
    return () => {
      window.removeEventListener('resize', place)
      dialog.close()
    }
  }, [anchor])
  return (
    <dialog
      ref={ref}
      aria-label="알림"
      className="popover"
      onCancel={(e) => { e.preventDefault(); onClose() }}
      onClick={(e) => { if (e.target === e.currentTarget) onClose() }}
    >
      <NotificationList onClose={onClose} />
    </dialog>
  )
}

