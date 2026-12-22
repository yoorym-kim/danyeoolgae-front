import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import AuthLayout from '../components/common/AuthLayout'
import Logo from '../components/common/Logo'
import TextField from '../components/common/TextField'
import WaitingDog from '../components/common/WaitingDog'
import { ROUTES } from '../constants'
import { useSignup } from '../hooks/useAuth'
import { EMAIL_PATTERN, PASSWORD_HINT, PASSWORD_PATTERN } from '../utils/validation'

export default function SignupPage() {
  const navigate = useNavigate()
  const { mutate, isPending, error } = useSignup()
  const [form, setForm] = useState({ email: '', password: '', nickname: '' })
  const [touched, setTouched] = useState(false)

  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm({ ...form, [k]: e.target.value })

  const errors = {
    email: EMAIL_PATTERN.test(form.email) ? '' : '이메일 형식이 올바르지 않습니다',
    password: PASSWORD_PATTERN.test(form.password) ? '' : PASSWORD_HINT,
    nickname: form.nickname.length >= 2 && form.nickname.length <= 12 ? '' : '닉네임은 2~12자로 입력해 주세요',
  }
  const valid = !errors.email && !errors.password && !errors.nickname

  const submit = (e: FormEvent) => {
    e.preventDefault()
    setTouched(true)
    if (!valid) return
    mutate(form, { onSuccess: () => navigate(ROUTES.home, { replace: true }) })
  }

  return (
    <AuthLayout
      intro={
        <>
          <Logo className="text-2xl lg:text-5xl" />
          <WaitingDog className="mx-auto mt-8 hidden w-full max-w-lg lg:block" />
        </>
      }
    >
      <h1 className="title">회원가입</h1>
      <form onSubmit={submit} noValidate className="space-y-5">
        <TextField label="이메일" name="email" type="email" autoComplete="email" value={form.email} onChange={set('email')} error={touched ? errors.email : ''} />
        <TextField label="비밀번호" name="password" type="password" autoComplete="new-password" value={form.password} onChange={set('password')} error={touched ? errors.password : ''} hint={PASSWORD_HINT} />
        <TextField label="닉네임" name="nickname" autoComplete="nickname" value={form.nickname} onChange={set('nickname')} error={touched ? errors.nickname : ''} />
        {error && <p role="alert" className="text-sm text-danger">{error.message}</p>}
        <button type="submit" disabled={isPending} className="btn w-full">
          {isPending ? '가입 중…' : '가입하기'}
        </button>
      </form>
      <p className="text-center text-sm text-mauve">
        이미 계정이 있나요? <Link to={ROUTES.login} className="link">로그인</Link>
      </p>
    </AuthLayout>
  )
}
