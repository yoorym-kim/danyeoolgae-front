import { useReanalyze } from '../../hooks/useSession'

interface Props {
  sessionId: number
  /** 지금 있는 리포트를 바꾸기 전에 묻는 말 */
  confirm?: string
  className?: string
}

export default function Reanalyze({ sessionId, confirm, className = 'btn w-full' }: Props) {
  const { mutate, isPending, error } = useReanalyze(sessionId)
  return (
    <>
      <button type="button" disabled={isPending} onClick={() => (!confirm || window.confirm(confirm)) && mutate()} className={className}>
        {isPending ? '요청하는 중…' : '다시 분석하기'}
      </button>
      {error && <p role="alert" className="text-sm text-danger">{error.message}</p>}
    </>
  )
}
