import { useState, type FormEvent } from 'react'
import { nicknameError } from '../../utils/validation'
import TextField from '../common/TextField'

interface Props {
  initial: string
  submitLabel: string
  isPending: boolean
  error?: string
  onSubmit: (nickname: string) => void
  onCancel?: () => void
  /** 휴대폰에서 단추를 화면 아래에 둔다 */
  spread?: boolean
}

export default function NicknameForm({ initial, submitLabel, isPending, error, onSubmit, onCancel, spread = false }: Props) {
  const [nickname, setNickname] = useState(initial)
  const [touched, setTouched] = useState(false)
  const invalid = nicknameError(nickname)

  const submit = (e: FormEvent) => {
    e.preventDefault()
    setTouched(true)
    if (!invalid && !isPending) onSubmit(nickname.trim())
  }

  return (
    <form onSubmit={submit} noValidate className={spread ? 'flex flex-col gap-4 max-lg:grow' : 'space-y-4'}>
      <TextField label="닉네임" name="nickname" autoComplete="nickname" placeholder="예: 집사, 주인, 보리 아빠" value={nickname} onChange={(e) => setNickname(e.target.value)} error={touched ? invalid : ''} hint="2~12자. 나중에 내 계정에서 바꿀 수 있어요." />
      {error && <p role="alert" className="text-sm text-danger">{error}</p>}
      <div className={`flex gap-4 ${spread ? 'max-lg:mt-auto' : ''}`}>
        {onCancel && <button type="button" onClick={onCancel} className="btn-line flex-1">취소</button>}
        <button type="submit" disabled={isPending} className="btn flex-1">{isPending ? '저장 중…' : submitLabel}</button>
      </div>
    </form>
  )
}
