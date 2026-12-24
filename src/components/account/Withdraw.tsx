import { useState, type FormEvent } from 'react'
import { ACCOUNT_DAYS } from '../../constants'
import { useWithdraw } from '../../hooks/useAuth'
import { useHousehold } from '../../hooks/useHousehold'
import Icon from '../common/Icon'
import Modal from '../common/Modal'
import TextField from '../common/TextField'

/** 탈퇴 단추와, 무엇이 지워지는지 알리고 비밀번호를 확인하는 창. 카카오로 가입했으면 확인할 비밀번호가 없다. */
export default function Withdraw({ hasPassword }: { hasPassword: boolean }) {
  const family = (useHousehold().data?.members.length ?? 1) > 1
  const [open, setOpen] = useState(false)
  const [password, setPassword] = useState('')
  const { mutate, isPending, error, reset } = useWithdraw()
  const close = () => {
    if (isPending) return
    reset()
    setPassword('')
    setOpen(false)
  }
  const submit = (e: FormEvent) => {
    e.preventDefault()
    mutate(hasPassword ? password : undefined)
  }
  return (
    <>
      <button type="button" onClick={() => setOpen(true)} className="btn-small text-danger">
        <Icon name="trash" className="mr-1.5 size-5" />
        회원 탈퇴
      </button>
      {open && (
        <Modal title="정말 탈퇴할까요?" onClose={close}>
          <ul className="list-disc space-y-1 pl-5 text-sm">
            {family ? (
              <li>아이의 기록과 영상은 우리집에서 함께하는 분들에게 남아요.</li>
            ) : (
              <>
                <li>올린 영상과 캡처, 아이 사진을 바로 지워요.</li>
                <li>공유한 링크는 더 이상 열리지 않아요.</li>
              </>
            )}
            <li>{family ? '계정은' : '계정과 기록은'} {ACCOUNT_DAYS}일 뒤에 지워요. 그동안 같은 {hasPassword ? '이메일로' : '카카오 계정으로'} 다시 가입할 수 없어요.</li>
            <li className="font-bold">탈퇴한 뒤에는 되돌릴 수 없어요.</li>
          </ul>
          <form onSubmit={submit} className="space-y-4">
            {hasPassword ? <TextField label="비밀번호 확인" name="withdrawPassword" type="password" autoComplete="current-password" required value={password} error={error?.message} onChange={(e) => setPassword(e.target.value)} /> : error && <p role="alert" className="text-sm text-danger">{error.message}</p>}
            <div className="flex gap-4">
              <button type="button" onClick={close} disabled={isPending} className="btn-line flex-1">취소</button>
              <button type="submit" disabled={isPending || (hasPassword && !password)} className="btn-danger flex-1">{isPending ? '탈퇴 중…' : '탈퇴하기'}</button>
            </div>
          </form>
        </Modal>
      )}
    </>
  )
}
