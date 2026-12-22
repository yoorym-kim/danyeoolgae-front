import { useEffect, useState } from 'react'
import { Navigate, Outlet } from 'react-router-dom'
import { ROUTES } from '../../constants'
import { restoreSession } from '../../lib/api/client'
import { useAuthStore } from '../../stores/authStore'
import Loading from '../common/Loading'

/** 새로고침 직후에는 리프레시 토큰으로 세션을 복원한 뒤 판단한다. */
export default function ProtectedRoute() {
  const accessToken = useAuthStore((s) => s.accessToken)
  const [restoring, setRestoring] = useState(!accessToken)

  useEffect(() => {
    if (accessToken) return
    restoreSession().finally(() => setRestoring(false))
  }, [accessToken])

  if (accessToken) return <Outlet />
  if (restoring) return <Loading className="p-6" />
  return <Navigate to={ROUTES.login} replace />
}
