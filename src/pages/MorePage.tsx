import { Link, useNavigate } from 'react-router-dom'
import { ROUTES } from '../constants'
import { useLogout } from '../hooks/useAuth'

const item = 'block w-full rounded-lg border border-gray-300 px-4 py-3 text-left font-medium'

export default function MorePage() {
  const navigate = useNavigate()
  const { mutate } = useLogout()
  return (
    <main className="mx-auto max-w-md space-y-3 p-6">
      <h1 className="text-2xl font-bold">더보기</h1>
      <Link to={ROUTES.pets} className={item}>우리 아이 관리</Link>
      <Link to={ROUTES.zones} className={item}>구역 지정</Link>
      <Link to={ROUTES.reports} className={item}>전문가 공유</Link>
      <button type="button" onClick={() => mutate(undefined, { onSettled: () => navigate(ROUTES.login, { replace: true }) })} className={item}>
        로그아웃
      </button>
    </main>
  )
}
