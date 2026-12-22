import { useState, type FormEvent } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import AuthLayout from '../components/common/AuthLayout'
import Logo from '../components/common/Logo'
import TextField from '../components/common/TextField'
import WaitingPets from '../components/common/WaitingPets'
import { ROUTES } from '../constants'
import { useLogin } from '../hooks/useAuth'
import { useAuthStore } from '../stores/authStore'

export default function LoginPage() {
  const navigate = useNavigate()
  const loggedIn = useAuthStore((s) => !!s.accessToken)
  const { mutate, isPending, error } = useLogin()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')

  if (loggedIn) return <Navigate to={ROUTES.home} replace />

  const submit = (e: FormEvent) => {
    e.preventDefault()
    mutate({ email, password }, { onSuccess: () => navigate(ROUTES.home, { replace: true }) })
  }

  return (
    <AuthLayout
      intro={
        <>
          <h1><Logo className="text-4xl lg:text-5xl" /></h1>
          <p className="mt-2 text-muted lg:text-lg">외출 영상으로 확인하는 우리 아이 불안지수 리포트</p>
          <WaitingPets className="mx-auto mt-4 w-full max-w-72 lg:mt-8 lg:max-w-lg" />
        </>
      }
    >
      <form onSubmit={submit} className="space-y-5">
        <TextField label="이메일" name="email" type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
        <TextField label="비밀번호" name="password" type="password" autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} />
        {error && <p role="alert" className="text-sm text-danger">{error.message}</p>}
        <button type="submit" disabled={isPending} className="btn w-full">
          {isPending ? '로그인 중…' : '로그인'}
        </button>
      </form>
      <p className="text-center text-sm text-muted">
        처음이신가요? <Link to={ROUTES.signup} className="link">회원가입</Link>
      </p>
    </AuthLayout>
  )
}
