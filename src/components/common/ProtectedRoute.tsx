import { useEffect, useState } from 'react'
import { generatePath, Navigate, Outlet } from 'react-router-dom'
import { ROUTES } from '../../constants'
import { restoreSession } from '../../lib/api/client'
import { useAuthStore } from '../../stores/authStore'
import { keptInvite } from '../../utils/invite'
import Loading from '../common/Loading'

/** 새로고침 직후에는 리프레시 토큰으로 세션을 복원한 뒤 판단한다. */
export default function ProtectedRoute() {
  const accessToken = useAuthStore((s) => s.accessToken)
  const [restoring, setRestoring] = useState(!accessToken)

  useEffect(() => {
    if (accessToken) return
    restoreSession().finally(() => setRestoring(false))
  }, [accessToken])

  // 초대 링크로 와서 로그인이나 가입을 마쳤으면 초대 화면으로 돌아간다.
  const invite = accessToken && keptInvite()
  if (invite) return <Navigate to={generatePath(ROUTES.invite, { token: invite })} replace />
  if (accessToken) return <Outlet />
  if (restoring) return <Loading className="p-6" />
  return <Navigate to={ROUTES.login} replace />
}
