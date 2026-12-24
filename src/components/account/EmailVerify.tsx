import { useState } from 'react'
import { useSendEmailCode, useVerifyEmailCode } from '../../hooks/useAuthOptions'
import { useNow } from '../../hooks/useNow'
import { countdown } from '../../utils/validation'
import Icon from '../common/Icon'
import TextField from '../common/TextField'

interface Props {
  /** 무엇을 하려고 인증하는지. 비밀번호를 바꿀 때는 로그인한 사람의 이메일로 보낸다 */
  purpose?: 'signup' | 'password'
  email: string
  /** 이메일 형식이 맞는지 */
  emailValid: boolean
  /** 마지막 단추를 눌렀는데 아직 인증하지 않았는지 */
  missing: boolean
  verified: boolean
  /** 인증을 마치면 마지막에 함께 보낼 코드를 넘긴다 */
  onVerified: (code: string) => void
}

/** 인증코드를 메일로 받아 확인한다. 이메일을 고치면 부모가 key를 바꿔 처음부터 다시 한다. */
export default function EmailVerify({ purpose = 'signup', email, emailValid, missing, verified, onVerified }: Props) {
  const send = useSendEmailCode(purpose)
  const verify = useVerifyEmailCode(purpose)
  const [code, setCode] = useState('')
  const [until, setUntil] = useState<{ code: number; resend: number }>()
  const now = useNow(!!until && !verified)

  if (verified) {
    return <p role="status" className="flex items-center gap-2 text-sm font-semibold text-calm-ink"><Icon name="check" className="size-5" />이메일 인증을 마쳤어요</p>
  }

  const left = until ? until.code - now : 0
  const wait = until ? Math.ceil((until.resend - now) / 1000) : 0
  const request = () =>
    send.mutate(email, {
      onSuccess: ({ expiresIn, resendAfter }) => {
        const at = Date.now()
        setUntil({ code: at + expiresIn * 1000, resend: at + resendAfter * 1000 })
        setCode('')
        verify.reset()
      },
    })
  const check = () => {
    if (code.length === 6 && left > 0 && !verify.isPending) verify.mutate({ email, code }, { onSuccess: () => onVerified(code) })
  }

  return (
    <div className="space-y-4">
      <button type="button" onClick={request} disabled={!emailValid || send.isPending || wait > 0} className="btn-soft w-full">
        {send.isPending ? '보내는 중…' : !until ? '이메일 인증코드 보내기' : wait > 0 ? `인증코드 재전송 (${wait}초 뒤)` : '인증코드 재전송'}
      </button>
      {send.error && <p role="alert" className="text-sm text-danger">{send.error.message}</p>}
      {until && (
        <TextField
          label="인증코드"
          name="emailCode"
          inputMode="numeric"
          autoComplete="one-time-code"
          maxLength={6}
          placeholder="숫자 6자리"
          value={code}
          onChange={(e) => {
            setCode(e.target.value.replace(/\D/g, ''))
            verify.reset()
          }}
          onKeyDown={(e) => {
            if (e.key !== 'Enter') return
            e.preventDefault()
            check()
          }}
          error={left <= 0 ? '시간이 지났어요. 인증코드를 다시 받아 주세요' : verify.error?.message ?? (missing ? '인증 버튼을 눌러 인증을 마쳐 주세요' : '')}
          hint="메일이 보이지 않으면 스팸함도 확인해 주세요."
          action={
            <button type="button" onClick={check} disabled={code.length !== 6 || left <= 0 || verify.isPending} className="btn shrink-0 px-5">
              {verify.isPending ? '확인 중…' : '인증'}
            </button>
          }
        />
      )}
      {left > 0 && <p role="timer" className="text-sm text-muted">남은 시간 <strong className="tabular-nums text-violet-deep">{countdown(left)}</strong></p>}
      {!until && !send.error && missing && <p className="text-sm text-danger">이메일 인증을 마쳐 주세요</p>}
    </div>
  )
}
