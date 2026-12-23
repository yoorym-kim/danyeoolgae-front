import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import KakaoButton from '../components/account/KakaoButton'
import AuthLayout from '../components/common/AuthLayout'
import TextField from '../components/common/TextField'
import { ROUTES } from '../constants'
import { useLogin } from '../hooks/useAuth'
import { emailError } from '../utils/validation'

export default function LoginPage() {
  const navigate = useNavigate()
  const { mutate, isPending, error } = useLogin()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [touched, setTouched] = useState(false)
  const errors = { email: emailError(email), password: password ? '' : '비밀번호를 입력해 주세요' }

  const submit = (e: FormEvent) => {
    e.preventDefault()
    setTouched(true)
    if (errors.email || errors.password) return
    mutate({ email, password }, { onSuccess: () => navigate(ROUTES.home, { replace: true }) })
  }

  return (
    <AuthLayout title="혼자 있는 시간을 살펴볼게요">
      <form onSubmit={submit} noValidate className="space-y-5">
        <TextField label="이메일" name="email" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} error={touched ? errors.email : ''} />
        <TextField label="비밀번호" name="password" type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} error={touched ? errors.password : ''} />
        {error && <p role="alert" className="text-sm text-danger">{error.message}</p>}
        <button type="submit" disabled={isPending} className="btn w-full">
          {isPending ? '로그인 중…' : '로그인'}
        </button>
      </form>
      <KakaoButton />
      <p className="text-center text-sm text-muted">
        처음이신가요? <Link to={ROUTES.signup} className="link">회원가입</Link>
      </p>
    </AuthLayout>
  )
}
