import { useState, type FormEvent } from 'react'
import { useUpdateMe } from '../../hooks/useMe'
import { nicknameError } from '../../utils/validation'
import TextField from '../common/TextField'

interface Props {
  initial: string
  submitLabel: string
  onDone: () => void
  onCancel?: () => void
}

export default function NicknameForm({ initial, submitLabel, onDone, onCancel }: Props) {
  const { mutate, isPending, error } = useUpdateMe()
  const [nickname, setNickname] = useState(initial)
  const [touched, setTouched] = useState(false)
  const invalid = nicknameError(nickname)

  const submit = (e: FormEvent) => {
    e.preventDefault()
    setTouched(true)
    if (!invalid) mutate(nickname.trim(), { onSuccess: onDone })
  }

  return (
    <form onSubmit={submit} noValidate className="space-y-4">
      <TextField label="닉네임" name="nickname" autoComplete="nickname" placeholder="예: 보리맘" value={nickname} onChange={(e) => setNickname(e.target.value)} error={touched ? invalid : ''} hint="2~12자. 나중에 홈에서 바꿀 수 있어요." />
      {error && <p role="alert" className="text-sm text-danger">{error.message}</p>}
      <div className="flex gap-2">
        {onCancel && <button type="button" onClick={onCancel} className="btn-line flex-1">취소</button>}
        <button type="submit" disabled={isPending} className="btn flex-1">{isPending ? '저장 중…' : submitLabel}</button>
      </div>
    </form>
  )
}
