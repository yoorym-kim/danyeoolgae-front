import { useEffect, type MouseEvent } from 'react'
import { Link, Outlet, useLocation } from 'react-router-dom'
import { ROUTES } from '../../constants'
import { useConfirmedLogout } from '../../hooks/useConfirmedLogout'
import { useUnreadCount } from '../../hooks/useNotifications'
import { useUploadStore } from '../../stores/uploadStore'
import { canLeave, MORE, NAV, navCurrent, uploadInProgress, uploadStatus } from '../../utils/layout'

// 아래쪽 메뉴의 현재 위치는 윗선으로, 넓은 화면의 왼쪽 메뉴에서는 왼선으로 표시한다.
const link =
  'flex h-14 flex-col items-center justify-center whitespace-nowrap border-t-4 border-transparent text-sm text-gray-600 aria-[current]:border-amber-700 aria-[current]:font-bold aria-[current]:text-gray-900 lg:h-12 lg:flex-row lg:justify-start lg:gap-2 lg:border-l-4 lg:border-t-0 lg:px-5'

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
    <div className="pb-16 lg:pb-0 lg:pl-56">
      <header className="border-b border-gray-200">
        <div className="mx-auto flex max-w-md items-center justify-between gap-2 px-6 py-2 lg:max-w-[1100px]">
          <Link to={ROUTES.home} onClick={guard} className="py-2 text-lg font-bold">다녀올개!</Link>
          <Link
            to={ROUTES.notifications}
            onClick={guard}
            aria-current={pathname === ROUTES.notifications ? 'page' : undefined}
            className="rounded-lg border border-gray-300 px-3 py-2 text-sm aria-[current]:border-gray-900 aria-[current]:font-bold"
          >
            <span aria-hidden="true">🔔 </span>알림
            {!!unread && (
              <span className="ml-2 rounded-full bg-amber-700 px-2 py-0.5 text-xs font-semibold text-white">읽지 않음 {unread}</span>
            )}
          </Link>
        </div>
      </header>
      <Outlet />
      <nav aria-label="주 메뉴" className="fixed inset-x-0 bottom-0 z-10 border-t border-gray-200 bg-white pb-[env(safe-area-inset-bottom)] lg:right-auto lg:top-0 lg:w-56 lg:overflow-y-auto lg:border-r lg:border-t-0 lg:pt-4">
        <ul className="mx-auto flex max-w-md lg:block">
          {NAV.map((tab) => (
            <li key={tab.to} className={tab.to === ROUTES.more ? 'flex-1 lg:hidden' : 'flex-1'}>
              <Link to={tab.to} onClick={guard} aria-current={navCurrent(tab, pathname)} className={link}>
                {tab.label}
                {tab.to === ROUTES.upload && status && <span className="text-[11px] leading-tight">{status}</span>}
              </Link>
            </li>
          ))}
        </ul>
        <ul className="hidden border-t border-gray-200 lg:block">
          {MORE.map((item) => (
            <li key={item.to}>
              <Link to={item.to} onClick={guard} aria-current={navCurrent(item, pathname)} className={link}>
                {item.label}
              </Link>
            </li>
          ))}
          <li>
            <button type="button" onClick={() => canLeave() && logout()} className={`w-full ${link}`}>
              로그아웃
            </button>
          </li>
        </ul>
      </nav>
    </div>
  )
}
