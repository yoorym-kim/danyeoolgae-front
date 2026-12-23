import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import KakaoButton from '../components/account/KakaoButton'
import TermsModal from '../components/account/TermsModal'
import AuthLayout from '../components/common/AuthLayout'
import Logo from '../components/common/Logo'
import LogoScene from '../components/common/LogoScene'
import TextField from '../components/common/TextField'
import { ROUTES } from '../constants'
import { useSignup } from '../hooks/useAuth'
import { useAuthOptions, useSendEmailCode } from '../hooks/useAuthOptions'
import { emailError, PASSWORD_HINT, PASSWORD_PATTERN } from '../utils/validation'

export default function SignupPage() {
  const navigate = useNavigate()
  const { mutate, isPending, error } = useSignup()
  const [form, setForm] = useState({ email: '', password: '' })
  const [touched, setTouched] = useState(false)
  const [agreed, setAgreed] = useState(false)
  const [terms, setTerms] = useState(false)
  const needsCode = !!useAuthOptions().data?.emailVerification
  const sendCode = useSendEmailCode()
  const [code, setCode] = useState('')
  const sent = sendCode.isSuccess && sendCode.variables === form.email // 주소를 고치면 다시 받는다

  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm({ ...form, [k]: e.target.value })

  const errors = {
    email: emailError(form.email),
    password: PASSWORD_PATTERN.test(form.password) ? '' : PASSWORD_HINT,
  }
  const codeError = !needsCode ? '' : !sent ? '이메일로 코드를 받아 주세요' : /^\d{6}$/.test(code) ? '' : '메일로 받은 숫자 6자리를 입력해 주세요'
  const valid = !errors.email && !errors.password && !codeError && agreed

  const submit = (e: FormEvent) => {
    e.preventDefault()
    setTouched(true)
    if (!valid) return
    mutate(needsCode ? { ...form, emailCode: code } : form, { onSuccess: () => navigate(ROUTES.welcome, { replace: true }) })
  }

  return (
    <AuthLayout
      intro={
        <>
          <div className="lg:hidden"><Logo center className="text-2xl [--px:3px]" /></div>
          <LogoScene className="hidden max-w-lg lg:block" logoClassName="text-5xl [--px:4px]" />
        </>
      }
    >
      <h1 className="title">회원가입</h1>
      <form onSubmit={submit} noValidate className="space-y-7">
        <TextField label="이메일" name="email" type="email" autoComplete="email" value={form.email} onChange={set('email')} error={touched ? errors.email : ''} />
        {needsCode && (
          <div className="space-y-4">
            <button type="button" onClick={() => sendCode.mutate(form.email, { onSuccess: () => setCode('') })} disabled={!!errors.email || sendCode.isPending} className="btn-soft w-full">
              {sendCode.isPending ? '보내는 중…' : sent ? '코드 다시 받기' : '이메일로 코드 받기'}
            </button>
            {sendCode.error && <p role="alert" className="text-sm text-danger">{sendCode.error.message}</p>}
            {sent ? (
              <TextField label="확인 코드" name="emailCode" inputMode="numeric" autoComplete="one-time-code" maxLength={6} value={code} onChange={(e) => setCode(e.target.value.replace(/\D/g, ''))} error={touched ? codeError : ''} hint="메일로 보낸 숫자 6자리예요. 10분 동안 쓸 수 있어요." />
            ) : (
              touched && !sendCode.error && <p className="text-sm text-danger">{codeError}</p>
            )}
          </div>
        )}
        <TextField label="비밀번호" name="password" type="password" autoComplete="new-password" value={form.password} onChange={set('password')} error={touched ? errors.password : ''} hint={PASSWORD_HINT} />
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
