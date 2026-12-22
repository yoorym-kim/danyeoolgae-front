import { useEffect, type MouseEvent } from 'react'
import { Link, Outlet, useLocation } from 'react-router-dom'
import { ROUTES } from '../../constants'
import { useConfirmedLogout } from '../../hooks/useConfirmedLogout'
import { useUnreadCount } from '../../hooks/useNotifications'
import { useUploadStore } from '../../stores/uploadStore'
import { canLeave, MORE, NAV, navCurrent, uploadInProgress, uploadStatus } from '../../utils/layout'
import Icon from './Icon'
import Logo from './Logo'

// 현재 위치는 색만이 아니라 굵은 글자와 채운 배경으로도 표시한다.
const link =
  'group flex min-h-16 flex-col items-center justify-center gap-0.5 whitespace-nowrap text-xs font-medium text-mauve aria-[current]:font-bold aria-[current]:text-plum lg:min-h-12 lg:flex-row lg:justify-start lg:gap-3 lg:rounded-xl lg:px-5 lg:text-base lg:hover:bg-plum-soft lg:aria-[current]:bg-plum-soft'
const pill = 'flex h-8 w-14 items-center justify-center rounded-full group-aria-[current]:bg-plum-soft lg:h-auto lg:w-auto lg:group-aria-[current]:bg-transparent'
const uploadPill = 'flex h-8 w-14 items-center justify-center rounded-full bg-coral text-plum lg:h-auto lg:w-auto lg:bg-transparent lg:text-inherit'

/** 로그인 후 화면의 공통 헤더와 메뉴. 메뉴는 좁으면 아래, 1024px부터 왼쪽에 둔다. */
export default function AppLayout() {
  const { pathname } = useLocation()
  const { data: unread, refetch } = useUnreadCount()
  // 헤더는 화면을 옮겨도 남아 있으므로 옮길 때마다 읽지 않은 수를 다시 받는다.
  useEffect(() => {
    void refetch()
  }, [pathname, refetch])

  const status = useUploadStore((s) => uploadStatus(s.phase, s.uploadedBytes, s.totalBytes))
  const uploading = useUploadStore((s) => uploadInProgress(s.phase))
  // 전송은 화면을 옮겨도 이어지므로, 창을 닫거나 새로고침할 때의 경고도 어느 화면에서든 건다.
  useEffect(() => {
    if (!uploading) return
    const warn = (e: BeforeUnloadEvent) => e.preventDefault()
    window.addEventListener('beforeunload', warn)
    return () => window.removeEventListener('beforeunload', warn)
  }, [uploading])

  const logout = useConfirmedLogout()

  const guard = (e: MouseEvent) => {
    // 새 탭으로 여는 클릭은 지금 화면을 벗어나지 않는다.
    if (e.metaKey || e.ctrlKey || e.shiftKey) return
    if (!canLeave()) e.preventDefault()
  }

  return (
    <div className="pb-20 lg:pb-0 lg:pl-64">
      <header className="mx-auto flex max-w-md items-center justify-between gap-2 px-6 pt-4 lg:max-w-[1100px] lg:justify-end">
        <Link to={ROUTES.home} onClick={guard} className="rounded-full py-1 lg:hidden">
          <Logo />
        </Link>
        <Link
          to={ROUTES.notifications}
          onClick={guard}
          aria-current={pathname === ROUTES.notifications ? 'page' : undefined}
          className="btn-small gap-1.5 border-line aria-[current]:border-plum aria-[current]:bg-plum-soft"
        >
          <Icon name="bell" className="size-5" />
          알림
          {!!unread && (
            <span className="rounded-full bg-coral px-2 py-0.5 text-xs font-bold text-plum">
              <span className="sr-only">읽지 않음 </span>
              {unread}
            </span>
          )}
        </Link>
      </header>
      <Outlet />
      <nav aria-label="주 메뉴" className="fixed inset-x-0 bottom-0 z-10 rounded-t-3xl bg-white pb-[env(safe-area-inset-bottom)] shadow-[0_-4px_24px_rgb(52_0_104/0.1)] lg:right-auto lg:top-0 lg:w-64 lg:overflow-y-auto lg:rounded-none lg:rounded-r-4xl lg:p-5 lg:shadow-card">
        <Link to={ROUTES.home} onClick={guard} className="mb-6 hidden rounded-full px-3 py-2 lg:block">
          <Logo />
        </Link>
        <ul className="mx-auto flex max-w-md px-2 lg:block lg:space-y-1 lg:px-0">
          {NAV.map((tab) => (
            <li key={tab.to} className={tab.to === ROUTES.more ? 'flex-1 lg:hidden' : 'flex-1'}>
              <Link to={tab.to} onClick={guard} aria-current={navCurrent(tab, pathname)} className={link}>
                <span className={tab.to === ROUTES.upload ? uploadPill : pill}>
                  <Icon name={tab.icon} />
                </span>
                {tab.label}
                {tab.to === ROUTES.upload && status && <span className="text-[11px] leading-tight">{status}</span>}
              </Link>
            </li>
          ))}
        </ul>
        <ul className="mt-4 hidden space-y-1 border-t border-line pt-4 lg:block">
          {MORE.map((item) => (
            <li key={item.to}>
              <Link to={item.to} onClick={guard} aria-current={navCurrent(item, pathname)} className={link}>
                <Icon name={item.icon} />
                {item.label}
              </Link>
            </li>
          ))}
          <li>
            <button type="button" onClick={() => canLeave() && logout()} className={`w-full ${link}`}>
              <Icon name="logout" />
              로그아웃
            </button>
          </li>
        </ul>
      </nav>
    </div>
  )
}
