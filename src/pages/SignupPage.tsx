import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import KakaoButton from '../components/account/KakaoButton'
import EmailVerify from '../components/account/EmailVerify'
import TermsModal from '../components/account/TermsModal'
import AuthLayout from '../components/common/AuthLayout'
import TextField from '../components/common/TextField'
import { ROUTES } from '../constants'
import { useSignup } from '../hooks/useAuth'
import { useAuthOptions } from '../hooks/useAuthOptions'
import { ApiError } from '../lib/api/client'
import { emailError, PASSWORD_HINT, PASSWORD_PATTERN } from '../utils/validation'

export default function SignupPage() {
  const navigate = useNavigate()
  const { mutate, isPending, error } = useSignup()
  const [form, setForm] = useState({ email: '', password: '', confirm: '' })
  const [touched, setTouched] = useState(false)
  const [agreed, setAgreed] = useState(false)
  const [terms, setTerms] = useState(false)
  const needsCode = !!useAuthOptions().data?.emailVerification
  /** 인증을 마친 코드와 그 이메일. 이메일을 고치면 다시 인증한다 */
  const [verified, setVerified] = useState<{ email: string; code: string }>()
  const [attempt, setAttempt] = useState(0)
  const confirmed = verified?.email === form.email

  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm({ ...form, [k]: e.target.value })

  const errors = {
    email: emailError(form.email),
    password: PASSWORD_PATTERN.test(form.password) ? '' : PASSWORD_HINT,
    confirm: form.confirm && form.confirm === form.password ? '' : form.confirm ? '비밀번호가 서로 달라요' : '비밀번호를 한 번 더 입력해 주세요',
  }
  const valid = !errors.email && !errors.password && !errors.confirm && (!needsCode || confirmed) && agreed

  const submit = (e: FormEvent) => {
    e.preventDefault()
    setTouched(true)
    if (!valid) return
    const { email, password } = form
    mutate({ email, password, termsAgreed: true, ...(needsCode && { emailCode: verified!.code }) }, {
      onSuccess: () => navigate(ROUTES.welcome, { replace: true }),
      onError: (e) => {
        // 인증하고 오래 지나 코드가 만료됐으면 인증부터 다시 한다.
        if (!(e instanceof ApiError) || !e.code.startsWith('EMAIL_CODE')) return
        setVerified(undefined)
        setAttempt((n) => n + 1)
      },
    })
  }

  return (
    <AuthLayout title="회원가입">
      <form onSubmit={submit} noValidate className="space-y-5">
        <TextField label="이메일" name="email" type="email" autoComplete="email" value={form.email} onChange={set('email')} error={touched ? errors.email : ''} />
        {needsCode && (
          <EmailVerify key={`${form.email}-${attempt}`} email={form.email} emailValid={!errors.email} missing={touched && !errors.email} verified={confirmed} onVerified={(code) => setVerified({ email: form.email, code })} />
        )}
        <TextField label="비밀번호" name="password" type="password" autoComplete="new-password" value={form.password} onChange={set('password')} error={touched ? errors.password : ''} hint={PASSWORD_HINT} />
        <TextField label="비밀번호 확인" name="confirm" type="password" autoComplete="new-password" value={form.confirm} onChange={set('confirm')} error={touched || form.confirm.length >= form.password.length ? (touched || form.confirm ? errors.confirm : '') : ''} />
        <div className="space-y-2">
          <div className="flex min-h-11 items-center gap-3 text-sm">
            <input id="agreed" type="checkbox" checked={agreed} onChange={(e) => setAgreed(e.target.checked)} aria-invalid={touched && !agreed} />
            <span>
              <button type="button" onClick={() => setTerms(true)} className="link">이용약관</button>
              <label htmlFor="agreed" className="cursor-pointer">에 동의해요 <span className="text-muted">(필수)</span></label>
            </span>
          </div>
          {touched && !agreed && <p className="text-sm text-danger">이용약관에 동의해야 가입할 수 있어요</p>}
        </div>
        {error && <p role="alert" className="text-sm text-danger">{error.message}</p>}
        <button type="submit" disabled={isPending} className="btn w-full">
          {isPending ? '가입 중…' : '가입하기'}
        </button>
      </form>
      <KakaoButton />
      {terms && <TermsModal onClose={() => setTerms(false)} onAgree={() => { setAgreed(true); setTerms(false) }} />}
      <p className="text-center text-sm text-muted">
        이미 계정이 있나요? <Link to={ROUTES.login} className="link">로그인</Link>
      </p>
    </AuthLayout>
  )
}
