import { useEffect, type MouseEvent } from 'react'
import { Link, Outlet, useLocation } from 'react-router-dom'
import { ROUTES } from '../../constants'
import { useUnreadCount } from '../../hooks/useNotifications'
import { useUploadStore } from '../../stores/uploadStore'
import { canLeave, NAV, navCurrent, uploadInProgress, uploadStatus } from '../../utils/layout'

/** 로그인 후 화면의 공통 헤더와 하단 메뉴. */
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

  const guard = (e: MouseEvent) => {
    // 새 탭으로 여는 클릭은 지금 화면을 벗어나지 않는다.
    if (e.metaKey || e.ctrlKey || e.shiftKey) return
    if (!canLeave()) e.preventDefault()
  }

  return (
    <div className="pb-16">
      <header className="border-b border-gray-200">
        <div className="mx-auto flex max-w-md items-center justify-between gap-2 px-6 py-2">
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
      <nav aria-label="주 메뉴" className="fixed inset-x-0 bottom-0 z-10 border-t border-gray-200 bg-white pb-[env(safe-area-inset-bottom)]">
        <ul className="mx-auto flex max-w-md">
          {NAV.map((tab) => (
            <li key={tab.to} className="flex-1">
              <Link
                to={tab.to}
                onClick={guard}
                aria-current={navCurrent(tab, pathname)}
                className="flex h-14 flex-col items-center justify-center whitespace-nowrap border-t-4 border-transparent text-sm text-gray-600 aria-[current]:border-amber-700 aria-[current]:font-bold aria-[current]:text-gray-900"
              >
                {tab.label}
                {tab.to === ROUTES.upload && status && <span className="text-[11px] leading-tight">{status}</span>}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </div>
  )
}
