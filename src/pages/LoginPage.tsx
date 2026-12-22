import { useState, type FormEvent } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import TextField from '../components/common/TextField'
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
    <main className="mx-auto max-w-sm p-6">
      <h1 className="text-2xl font-bold">🐶 다녀올개!</h1>
      <p className="mt-1 text-sm text-gray-600">외출한 시간을 읽어 주는 반려견 케어 기록</p>
      <form onSubmit={submit} className="mt-8 space-y-4">
        <TextField label="이메일" name="email" type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
        <TextField label="비밀번호" name="password" type="password" autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} />
        {error && <p role="alert" className="text-sm text-red-600">{error.message}</p>}
        <button type="submit" disabled={isPending} className="w-full rounded-lg bg-amber-500 py-2 font-semibold text-white disabled:opacity-50">
          {isPending ? '로그인 중…' : '로그인'}
        </button>
      </form>
      <p className="mt-6 text-center text-sm text-gray-600">
        처음이신가요? <Link to={ROUTES.signup} className="font-medium text-amber-600">회원가입</Link>
      </p>
    </main>
  )
}
