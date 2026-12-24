import { useState, type FormEvent } from 'react'
import { useChangeStart } from '../../hooks/useSession'
import { fromKst, startedAtError, toKst, toKstInput } from '../../utils/kst'
import { dateTime } from '../../utils/report'
import Modal from '../common/Modal'
import TextField from '../common/TextField'

function StartForm({ sessionId, startedAt, onClose }: { sessionId: number; startedAt: string; onClose: () => void }) {
  const [value, setValue] = useState(startedAt.slice(0, 16))
  const [now, setNow] = useState(() => Date.now())
  const change = useChangeStart(sessionId)
  const invalid = startedAtError(value, now)
  const submit = (e: FormEvent) => {
    e.preventDefault()
    if (startedAtError(value, Date.now())) return setNow(Date.now())
    change.mutate(toKst(fromKst(value)), { onSuccess: onClose })
  }
  return (
    <form onSubmit={submit} className="space-y-4">
      <TextField label="외출 시작 시각 (한국 시각)" name="startedAt" type="datetime-local" required max={toKstInput(now)} value={value} error={invalid} onChange={(e) => { setNow(Date.now()); setValue(e.target.value) }} />
      <p className="text-sm text-muted">점수는 앞선 기록들과 비교해 정해요. 다른 외출과 순서가 바뀌면 그 사이와 뒤의 점수를 다시 계산해요.</p>
      {change.error && <p role="alert" className="text-sm text-danger">{change.error.message}</p>}
      <div className="flex gap-4">
        <button type="button" onClick={onClose} className="btn-line flex-1">취소</button>
        <button type="submit" disabled={!!invalid || change.isPending} className="btn flex-1">{change.isPending ? '저장 중…' : '저장하기'}</button>
      </div>
    </form>
  )
}

/** 외출을 시작한 시각. 파일 정보로 추정한 값이 틀렸으면 고칠 수 있다. */
export default function StartTime({ sessionId, startedAt }: { sessionId: number; startedAt: string }) {
  const [editing, setEditing] = useState(false)
  return (
    <div className="flex flex-wrap items-center gap-x-3 text-sm text-muted">
      <span>외출 시작 {dateTime(startedAt)}</span>
      <button type="button" onClick={() => setEditing(true)} aria-label="외출 시작 시각 수정" className="link min-h-11 text-sm">수정</button>
      {editing && <Modal title="외출 시작 시각 수정" onClose={() => setEditing(false)}><StartForm sessionId={sessionId} startedAt={startedAt} onClose={() => setEditing(false)} /></Modal>}
    </div>
  )
}
