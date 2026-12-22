import { Navigate, Outlet } from 'react-router-dom'
import { ROUTES } from '../../constants'
import { useMe } from '../../hooks/useMe'

/** 반려견과 닉네임을 아직 입력하지 않았으면 처음 입력 화면으로 보낸다. */
export default function OnboardingGate() {
  const { data, error } = useMe()
  // 확인하지 못했다고 쓰던 화면까지 막지는 않는다.
  if (error) return <Outlet />
  if (!data) return <p className="p-6 text-mauve">불러오는 중…</p>
  return data.onboarded ? <Outlet /> : <Navigate to={ROUTES.welcome} replace />
}
