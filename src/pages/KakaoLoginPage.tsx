import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import TermsText from '../components/account/TermsText'
import AuthLayout from '../components/common/AuthLayout'
import Loading from '../components/common/Loading'
import { ROUTES } from '../constants'
import { useKakaoLogin, useKakaoSignup } from '../hooks/useAuthOptions'
import { takeKakaoCode } from '../utils/kakao'

/** 카카오에서 돌아오는 화면. 코드를 서버로 보내 로그인하고, 처음 온 계정이면 약관 동의를 받고 가입한다. */
export default function KakaoLoginPage() {
  const navigate = useNavigate()
  const login = useKakaoLogin()
  const signup = useKakaoSignup()
  const [agreed, setAgreed] = useState(false)
  const started = useRef(false)
  const { mutate } = login

  useEffect(() => {
    if (started.current) return // 코드는 한 번만 쓸 수 있다
    started.current = true
    mutate(takeKakaoCode(location.search), { onSuccess: ({ signupToken }) => signupToken || navigate(ROUTES.home, { replace: true }) })
  }, [mutate, navigate])

  const signupToken = login.data?.signupToken
  if (signupToken) {
    return (
      <AuthLayout title="이용약관에 동의해 주세요">
        <TermsText />
        <label className="flex min-h-11 cursor-pointer items-center gap-3 text-sm">
          <input type="checkbox" checked={agreed} onChange={(e) => setAgreed(e.target.checked)} />
          <span>이용약관에 동의해요 <span className="text-muted">(필수)</span></span>
        </label>
        {signup.error && <p role="alert" className="text-sm text-danger">{signup.error.message}</p>}
        <div className="flex gap-4">
          <Link to={ROUTES.login} replace className="btn-line flex-1">취소</Link>
          <button type="button" onClick={() => signup.mutate(signupToken, { onSuccess: () => navigate(ROUTES.welcome, { replace: true }) })} disabled={!agreed || signup.isPending} className="btn flex-1">
            {signup.isPending ? '가입 중…' : '가입하기'}
          </button>
        </div>
      </AuthLayout>
    )
  }

  return (
    <AuthLayout title="카카오 로그인">
      {login.error ? (
        <>
          <p role="alert" className="text-sm text-danger">{login.error.message}</p>
          <Link to={ROUTES.login} replace className="btn w-full">로그인 화면으로</Link>
        </>
      ) : (
        <Loading />
      )}
    </AuthLayout>
  )
}
