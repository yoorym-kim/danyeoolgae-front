import { useEffect, useRef } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import AuthLayout from '../components/common/AuthLayout'
import Loading from '../components/common/Loading'
import { ROUTES } from '../constants'
import { useKakaoLogin } from '../hooks/useAuthOptions'
import { takeKakaoCode } from '../utils/kakao'

/** 카카오에서 돌아오는 화면. 코드를 서버로 보내 로그인한다. */
export default function KakaoLoginPage() {
  const navigate = useNavigate()
  const { mutate, error } = useKakaoLogin()
  const started = useRef(false)

  useEffect(() => {
    if (started.current) return // 코드는 한 번만 쓸 수 있다
    started.current = true
    mutate(takeKakaoCode(location.search), { onSuccess: () => navigate(ROUTES.home, { replace: true }) })
  }, [mutate, navigate])

  return (
    <AuthLayout title="카카오 로그인">
      {error ? (
        <>
          <p role="alert" className="text-sm text-danger">{error.message}</p>
          <Link to={ROUTES.login} replace className="btn w-full">로그인 화면으로</Link>
        </>
      ) : (
        <Loading />
      )}
    </AuthLayout>
  )
}
