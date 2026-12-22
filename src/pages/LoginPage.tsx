import { useState, type FormEvent } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import Logo from '../components/common/Logo'
import TextField from '../components/common/TextField'
import WaitingDog from '../components/common/WaitingDog'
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
    <main className="mx-auto max-w-md space-y-6 p-6 lg:pt-16">
      <div className="overflow-hidden rounded-4xl bg-mint pt-6 text-center">
        <h1><Logo className="text-4xl" /></h1>
        <p className="mt-1 text-mauve">외출한 시간을 읽어 주는 반려견 케어 기록</p>
        <WaitingDog className="mx-auto mt-2 w-full max-w-80" />
      </div>
      <form onSubmit={submit} className="card space-y-5 p-6">
        <TextField label="이메일" name="email" type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
        <TextField label="비밀번호" name="password" type="password" autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} />
        {error && <p role="alert" className="text-sm text-danger">{error.message}</p>}
        <button type="submit" disabled={isPending} className="btn w-full">
          {isPending ? '로그인 중…' : '로그인'}
        </button>
      </form>
      <p className="text-center text-sm text-mauve">
        처음이신가요? <Link to={ROUTES.signup} className="link">회원가입</Link>
      </p>
    </main>
  )
}
