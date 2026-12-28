import { Suspense, useEffect, type MouseEvent } from 'react'
import { Link, Outlet, useLocation } from 'react-router-dom'
import { ROUTES } from '../../constants'
import { useLiveUpdates } from '../../hooks/useLiveUpdates'
import { useUnreadCount } from '../../hooks/useNotifications'
import { useRenewPush } from '../../hooks/usePush'
import { preloadPages } from '../../pages'
import { useUploadStore } from '../../stores/uploadStore'
import { canLeave, MENU_GROUPS, NAV, navCurrent, uploadInProgress, uploadStatus } from '../../utils/layout'
import LogoutButton from '../account/LogoutButton'
import Icon from './Icon'
import Loading from './Loading'
import Logo from './Logo'
import NotificationBell from './NotificationBell'

// 현재 위치는 색만이 아니라 굵은 글자와 밑줄(넓은 화면은 채운 배경)로도 표시한다.
const tab = 'group flex min-h-14 flex-col items-center justify-center gap-1 whitespace-nowrap text-xs font-semibold text-muted aria-[current]:font-bold aria-[current]:text-ink'
const side = 'flex min-h-12 w-full items-center gap-3 rounded-2xl px-3.5 font-semibold text-muted transition-colors hover:bg-white/60 aria-[current]:bg-violet/14 aria-[current]:font-bold aria-[current]:text-ink'

/** 로그인 후 화면의 공통 헤더와 메뉴. 메뉴는 좁으면 아래, 1024px부터 왼쪽에 둔다. */
export default function AppLayout() {
  const { pathname } = useLocation()
  useLiveUpdates()
  useRenewPush()
  const { refetch } = useUnreadCount()
  useEffect(() => {
    // 지금 화면의 그림과 요청이 먼저 끝나도록 조금 뒤에 받는다
    const timer = setTimeout(preloadPages, 2_000)
    return () => clearTimeout(timer)
  }, [])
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
    <div className="pb-32 lg:pb-0 lg:pl-60 print:p-0!">
      <div className="relative mx-auto max-w-md lg:max-w-[1100px] print:max-w-none">
        <header className="print:hidden! flex items-center justify-between gap-2 px-5 pt-5 lg:absolute lg:top-6 lg:right-6 lg:z-1 lg:p-0">
          <Link to={ROUTES.home} onClick={guard} className="py-1 lg:hidden">
            <Logo small className="h-8" />
          </Link>
          <NotificationBell />
        </header>
        <Suspense fallback={<Loading className="p-6" />}><Outlet /></Suspense>
      </div>

      <nav aria-label="주 메뉴" className="glass print:hidden! fixed inset-x-3.5 bottom-[calc(0.875rem+env(safe-area-inset-bottom))] z-10 mx-auto max-w-md rounded-[2rem] px-2 py-1.5 lg:hidden">
        <ul className="flex items-center">
          {NAV.map((item) => {
            const current = navCurrent(item, pathname)
            return (
              <li key={item.to} className="flex-1">
                {item.to === ROUTES.upload ? (
                  <Link to={item.to} onClick={guard} aria-current={current} className="-mt-8 flex flex-col items-center gap-1 whitespace-nowrap text-xs font-semibold">
                    <span className="flex size-15.5 items-center justify-center rounded-full bg-ink text-white shadow-lg shadow-ink/25"><Icon name="upload" className="size-6.5" /></span>
                    <span className={current ? 'font-bold' : 'text-muted'}>{status || item.label}</span>
                  </Link>
                ) : (
                  <Link to={item.to} onClick={guard} aria-current={current} className={tab}>
                    <Icon name={item.icon} />
                    <span className="border-b-2 border-transparent group-aria-[current]:border-ink">{item.label}</span>
                  </Link>
                )}
              </li>
            )
          })}
        </ul>
      </nav>

      <nav aria-label="주 메뉴" className="glass print:hidden! fixed inset-y-0 left-0 z-10 hidden w-56 overflow-y-auto rounded-r-[2.25rem] px-4 py-8 lg:block">
        <Link to={ROUTES.home} onClick={guard} className="mb-6 block px-3.5"><Logo small className="h-10" /></Link>
        <div className="divide-y divide-edge/40">
          {MENU_GROUPS.map((group, i) => (
            <ul key={group[0].to} className="space-y-1.5 py-4 first:pt-0">
              {group.map((item) => (
                <li key={item.to}>
                  <Link to={item.to} onClick={guard} aria-current={navCurrent(item, pathname)} className={side}>
                    <Icon name={item.icon} />
                    {item.label}
                    {item.to === ROUTES.upload && status && <span className="text-[11px] leading-tight">{status}</span>}
                  </Link>
                </li>
              ))}
              {i === MENU_GROUPS.length - 1 && <li><LogoutButton className={side} /></li>}
            </ul>
          ))}
        </div>
      </nav>
    </div>
  )
}
