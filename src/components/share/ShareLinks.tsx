import { useState, type FormEvent } from 'react'
import { useCreateLink, useLinks, useRevokeLink } from '../../hooks/useShare'
import type { LinkTarget, ReportClip } from '../../types/share'
import { LINK_STATUS, linkStatus, MAX_EXPIRE_DAYS, utcDateTime } from '../../utils/share'
import TextField from '../common/TextField'
import ClipCard from './ClipCard'
import IssuedUrl from './IssuedUrl'

const button = 'btn-small'

interface Props {
  target: LinkTarget
  /** 링크로 볼 수 있는 것 */
  hint: string
  /** 메신저로 보낼 때 붙는 말 */
  message: string
  className?: string
  /** 링크에 담을 수 있는 대표 장면 */
  clips?: ReportClip[]
}

export default function ShareLinks({ target, hint, message, className = 'card p-5 lg:max-w-lg', clips = [] }: Props) {
  const links = useLinks(target)
  const create = useCreateLink(target)
  const revoke = useRevokeLink(target)
  const [days, setDays] = useState('7')
  const [withClips, setWithClips] = useState(false)
  const [picked, setPicked] = useState<number[]>([])
  const chosen = withClips ? clips.map((c) => c.sessionId).filter((id) => picked.includes(id)) : []
  const noClip = withClips && !chosen.length
  const [now] = useState(() => Date.now())
  const value = Number(days)
  const invalid = Number.isInteger(value) && value >= 1 && value <= MAX_EXPIRE_DAYS ? '' : `1~${MAX_EXPIRE_DAYS}일로 입력해 주세요`

  const submit = (e: FormEvent) => {
    e.preventDefault()
    if (!invalid && !noClip) create.mutate({ expiresInDays: value, clipSessionIds: chosen })
  }

  return (
    <section className={`space-y-4 ${className}`}>
      <h2 className="heading">공유 링크</h2>
      <p className="text-sm text-muted">{hint}</p>
      <form onSubmit={submit} noValidate className="space-y-2">
        <TextField label="유효 기간(일)" name="expiresInDays" type="number" min={1} max={MAX_EXPIRE_DAYS} value={days} onChange={(e) => setDays(e.target.value)} error={invalid} />
        {!!clips.length && (
          <div className="space-y-3 pt-1">
            <label className="flex min-h-11 items-center gap-3 text-sm font-semibold">
              <input type="checkbox" checked={withClips} onChange={(e) => setWithClips(e.target.checked)} />
              대표 장면 사진도 보여 주기
            </label>
            {withClips && (
              <>
                <p className="text-xs text-muted">집 안 모습이 담긴 사진이에요. 보여 줘도 괜찮은 것만 골라 주세요. 영상은 보이지 않아요.</p>
                <ul className="grid grid-cols-2 gap-3">
                  {clips.map(({ sessionId, scene }) => (
                    <ClipCard key={sessionId} clip={scene}>
                      <label className="mt-auto flex min-h-11 items-center gap-3 font-semibold">
                        <input type="checkbox" checked={picked.includes(sessionId)} onChange={(e) => setPicked(e.target.checked ? [...picked, sessionId] : picked.filter((id) => id !== sessionId))} />
                        보여 주기
                      </label>
                    </ClipCard>
                  ))}
                </ul>
                <p role="status" className="text-sm font-semibold">{noClip ? '보여 줄 사진을 하나 이상 골라 주세요' : `${chosen.length}장을 골랐어요`}</p>
              </>
            )}
          </div>
        )}
        <button type="submit" disabled={!!invalid || noClip || create.isPending} className="btn w-full">
          링크 만들기
        </button>
      </form>
      {create.error && <p role="alert" className="text-sm text-danger">{create.error.message}</p>}
      {create.data && <IssuedUrl key={create.data.linkId} url={create.data.url} label="공유 주소" message={message} />}

      {links.error && <p role="alert" className="text-sm text-danger">{links.error.message}</p>}
      {revoke.error && <p role="alert" className="text-sm text-danger">{revoke.error.message}</p>}
      {links.data?.length === 0 && <p className="text-sm text-muted">아직 만든 링크가 없어요.</p>}
      {!!links.data?.length && <p className="text-xs text-muted">만든 링크의 주소는 다시 볼 수 없어요. 잃어버렸다면 폐기하고 새로 만들어 주세요.</p>}
      <ul className="space-y-5">
        {links.data?.map((l) => {
          const status = linkStatus(l, now)
          return (
            <li key={l.linkId} className="inset space-y-1 p-4 text-sm">
              <p className="font-semibold">
                <span aria-hidden="true">{LINK_STATUS[status].symbol} </span>
                {LINK_STATUS[status].label}
              </p>
              <p>만료 {utcDateTime(l.expiresAt)}</p>
              {l.revokedAt && <p>폐기 {utcDateTime(l.revokedAt)}</p>}
              <p className="text-muted">
                {l.scope === 'SUMMARY_WITH_CLIPS' && '사진 포함 · '}열람 {l.accessCount}회{l.lastAccessedAt && ` · 마지막 ${utcDateTime(l.lastAccessedAt)}`}
              </p>
              {status === 'ACTIVE' && (
                <button
                  type="button"
                  disabled={revoke.isPending}
                  onClick={() => {
                    if (!window.confirm('이 링크를 폐기할까요? 다시 되돌릴 수 없어요.')) return
                    if (create.data?.linkId === l.linkId) create.reset()
                    revoke.mutate(l.linkId)
                  }}
                  className={button}
                >
                  폐기
                </button>
              )}
            </li>
          )
        })}
      </ul>
    </section>
  )
}
