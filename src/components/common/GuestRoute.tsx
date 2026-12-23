import { useEffect, useState } from 'react'
import { Navigate, Outlet } from 'react-router-dom'
import { ROUTES } from '../../constants'
import { restoreSession } from '../../lib/api/client'
import { savedRefreshToken, useAuthStore } from '../../stores/authStore'
import Loading from './Loading'

/** 로그인과 회원가입 화면은 로그인하지 않은 사람에게만 보여 준다. 뒤로 가기나 새로고침으로 들어와도 같다. */
export default function GuestRoute() {
  const accessToken = useAuthStore((s) => s.accessToken)
  const [restoring, setRestoring] = useState(!accessToken && !!savedRefreshToken())

  useEffect(() => {
    if (restoring) restoreSession().finally(() => setRestoring(false))
  }, [restoring])

  if (accessToken) return <Navigate to={ROUTES.home} replace />
  return restoring ? <Loading className="p-6" /> : <Outlet />
}
