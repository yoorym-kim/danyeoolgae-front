import { useState, type FormEvent } from 'react'
import { useChangePassword } from '../../hooks/useAuth'
import { ApiError } from '../../lib/api/client'
import { PASSWORD_HINT, passwordErrors } from '../../utils/validation'
import Modal from '../common/Modal'
import TextField from '../common/TextField'
import EmailVerify from './EmailVerify'

/** 가입할 때처럼 메일로 받은 코드를 확인한 뒤 비밀번호를 바꾼다. */
export default function ChangePassword({ email }: { email: string }) {
  const [open, setOpen] = useState(false)
  return (
    <>
      <button type="button" onClick={() => setOpen(true)} className="btn-small">비밀번호 변경</button>
      {open && <Form email={email} onClose={() => setOpen(false)} />}
    </>
  )
}

function Form({ email, onClose }: { email: string; onClose: () => void }) {
  const { mutate, isPending, error, isSuccess } = useChangePassword()
  const [form, setForm] = useState({ password: '', confirm: '' })
  const [code, setCode] = useState('')
  const [attempt, setAttempt] = useState(0)
  const [touched, setTouched] = useState(false)
  const errors = passwordErrors(form)
  const close = () => !isPending && onClose()

  const submit = (e: FormEvent) => {
    e.preventDefault()
    setTouched(true)
    if (!code || errors.password || errors.confirm || isPending) return
    mutate({ password: form.password, emailCode: code }, {
      onError: (e) => {
        // 인증하고 오래 지나 코드가 만료됐으면 인증부터 다시 한다.
        if (!(e instanceof ApiError) || !e.code.startsWith('EMAIL_CODE')) return
        setCode('')
        setAttempt((n) => n + 1)
      },
    })
  }

  if (isSuccess) {
    return (
      <Modal title="비밀번호를 바꿨어요" onClose={onClose}>
        <p className="text-sm">다른 기기에서는 로그아웃했어요. 새 비밀번호로 다시 로그인해 주세요.</p>
        <button type="button" onClick={onClose} className="btn w-full">확인</button>
      </Modal>
    )
  }
  return (
    <Modal title="비밀번호 변경" onClose={close}>
      <form onSubmit={submit} noValidate className="space-y-5">
        <p className="text-sm">가입한 이메일로 인증코드를 보내 본인인지 확인해요.<b className="mt-1 block break-all">{email}</b></p>
        <EmailVerify key={attempt} purpose="password" email={email} emailValid missing={touched} verified={!!code} onVerified={setCode} />
        <TextField label="새 비밀번호" name="newPassword" type="password" autoComplete="new-password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} error={touched ? errors.password : ''} hint={PASSWORD_HINT} />
        <TextField label="새 비밀번호 확인" name="newConfirm" type="password" autoComplete="new-password" value={form.confirm} onChange={(e) => setForm({ ...form, confirm: e.target.value })} error={touched || (form.confirm && form.confirm.length >= form.password.length) ? errors.confirm : ''} />
        {error && <p role="alert" className="text-sm text-danger">{error.message}</p>}
        <div className="flex gap-4">
          <button type="button" onClick={close} disabled={isPending} className="btn-line flex-1">취소</button>
          <button type="submit" disabled={isPending} className="btn flex-1">{isPending ? '바꾸는 중…' : '변경하기'}</button>
        </div>
      </form>
    </Modal>
  )
}
