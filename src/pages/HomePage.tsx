import { Link, useNavigate } from 'react-router-dom'
import { ROUTES } from '../constants'
import { useLogout } from '../hooks/useAuth'
import { useUnreadCount } from '../hooks/useNotifications'

export default function HomePage() {
  const navigate = useNavigate()
  const { mutate } = useLogout()
  const { data: unread } = useUnreadCount()
  return (
    <main className="mx-auto max-w-md p-6">
      <div className="flex items-center justify-between gap-2">
        <h1 className="text-2xl font-bold">다녀올개!</h1>
        <Link to={ROUTES.notifications} className="rounded-lg border border-gray-300 px-3 py-2 text-sm">
          <span aria-hidden="true">🔔 </span>알림
          {!!unread && (
            <span className="ml-2 rounded-full bg-amber-700 px-2 py-0.5 text-xs font-semibold text-white">읽지 않음 {unread}</span>
          )}
        </Link>
      </div>
      <p className="mt-2 text-gray-600">외출한 시간을 읽어 주는 반려견 케어 기록</p>
      <Link to={ROUTES.upload} className="mt-6 block rounded-lg bg-amber-500 px-4 py-2 text-center font-semibold text-white">
        영상 올리기
      </Link>
      <Link to={ROUTES.sessions} className="mt-3 block rounded-lg border border-amber-500 px-4 py-2 text-center font-semibold text-amber-600">
        외출 기록
      </Link>
      <Link to={ROUTES.progress} className="mt-3 block rounded-lg border border-amber-500 px-4 py-2 text-center font-semibold text-amber-600">
        진척 보기
      </Link>
      <Link to={ROUTES.reports} className="mt-3 block rounded-lg border border-amber-500 px-4 py-2 text-center font-semibold text-amber-600">
        전문가 공유
      </Link>
      <Link to={ROUTES.zones} className="mt-3 block rounded-lg border border-amber-500 px-4 py-2 text-center font-semibold text-amber-600">
        구역 지정
      </Link>
      <Link to={ROUTES.pets} className="mt-3 block rounded-lg border border-amber-500 px-4 py-2 text-center font-semibold text-amber-600">
        우리 아이 관리
      </Link>
      <button
        onClick={() => mutate(undefined, { onSettled: () => navigate(ROUTES.login, { replace: true }) })}
        className="mt-3 rounded-lg border border-gray-300 px-4 py-2 text-sm"
      >
        로그아웃
      </button>
    </main>
  )
}
