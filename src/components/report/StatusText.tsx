import type { SessionStatus } from '../../types/upload'
import { inProgress, STATUS_LABEL } from '../../utils/report'
import Spinner from '../common/Spinner'

/** 기록의 상태. 일이 이어지는 동안에는 돌아가는 고리와 짙은 배경으로 눈에 띄게 한다. */
export default function StatusText({ status }: { status: SessionStatus }) {
  if (!inProgress(status)) return <span className="text-sm text-muted">{STATUS_LABEL[status]}</span>
  return (
    <span className="inline-flex items-center gap-1.5 pixel-clip-sm bg-lavender-soft px-2.5 py-1 text-sm font-bold">
      <Spinner />
      {STATUS_LABEL[status]}
    </span>
  )
}
