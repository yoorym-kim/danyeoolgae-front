import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import TextField from '../components/common/TextField'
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
    <main className="mx-auto max-w-sm p-6">
      <h1 className="text-2xl font-bold">회원가입</h1>
      <form onSubmit={submit} noValidate className="mt-8 space-y-4">
        <TextField label="이메일" name="email" type="email" autoComplete="email" value={form.email} onChange={set('email')} error={touched ? errors.email : ''} />
        <TextField label="비밀번호" name="password" type="password" autoComplete="new-password" value={form.password} onChange={set('password')} error={touched ? errors.password : ''} hint={PASSWORD_HINT} />
        <TextField label="닉네임" name="nickname" autoComplete="nickname" value={form.nickname} onChange={set('nickname')} error={touched ? errors.nickname : ''} />
        {error && <p role="alert" className="text-sm text-red-600">{error.message}</p>}
        <button type="submit" disabled={isPending} className="w-full rounded-lg bg-amber-500 py-2 font-semibold text-white disabled:opacity-50">
          {isPending ? '가입 중…' : '가입하기'}
        </button>
      </form>
      <p className="mt-6 text-center text-sm text-gray-600">
        이미 계정이 있나요? <Link to={ROUTES.login} className="font-medium text-amber-600">로그인</Link>
      </p>
    </main>
  )
}
