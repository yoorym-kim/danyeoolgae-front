import { useState, type FormEvent } from 'react'
import { useCreateLink, useLinks, useRevokeLink } from '../../hooks/useShare'
import { LINK_STATUS, linkStatus, MAX_EXPIRE_DAYS, utcDateTime } from '../../utils/share'
import TextField from '../common/TextField'

const button = 'rounded-lg border border-gray-300 px-3 py-2 text-sm disabled:opacity-50'

/** 발급 직후 한 번만 볼 수 있는 주소 */
function IssuedUrl({ url }: { url: string }) {
  const [copied, setCopied] = useState<boolean>()
  const copy = () => {
    // 권한이 없거나 http 환경이면 클립보드를 쓸 수 없다.
    Promise.resolve()
      .then(() => navigator.clipboard.writeText(url))
      .then(() => setCopied(true), () => setCopied(false))
  }
  return (
    <div className="space-y-2 rounded-lg border border-amber-500 bg-amber-50 p-3">
      <p className="text-sm font-semibold">이 주소는 지금만 볼 수 있어요. 화면을 벗어나기 전에 복사해 주세요.</p>
      <input aria-label="공유 주소" readOnly value={url} onFocus={(e) => e.target.select()} className="w-full rounded border border-gray-300 bg-white px-2 py-1 text-xs" />
      <button type="button" onClick={copy} className={`${button} bg-white`}>주소 복사</button>
      {copied !== undefined && (
        <p role="status" className="text-sm">{copied ? '복사했어요.' : '복사하지 못했어요. 주소를 눌러 직접 복사해 주세요.'}</p>
      )}
    </div>
  )
}

export default function ShareLinks({ reportId }: { reportId: number }) {
  const links = useLinks(reportId)
  const create = useCreateLink(reportId)
  const revoke = useRevokeLink(reportId)
  const [days, setDays] = useState('7')
  const [now] = useState(() => Date.now())
  const value = Number(days)
  const invalid = Number.isInteger(value) && value >= 1 && value <= MAX_EXPIRE_DAYS ? '' : `1~${MAX_EXPIRE_DAYS}일로 입력해 주세요`

  const submit = (e: FormEvent) => {
    e.preventDefault()
    if (!invalid) create.mutate({ expiresInDays: value, scope: 'SUMMARY' })
  }

  return (
    <section className="space-y-3 lg:max-w-lg">
      <h2 className="font-semibold">공유 링크</h2>
      <p className="text-sm text-gray-600">링크를 가진 사람은 로그인 없이 아이 이름과 이 기간의 추이 요약을 볼 수 있어요.</p>
      <form onSubmit={submit} noValidate className="space-y-2">
        <TextField label="유효 기간(일)" name="expiresInDays" type="number" min={1} max={MAX_EXPIRE_DAYS} value={days} onChange={(e) => setDays(e.target.value)} error={invalid} />
        <button type="submit" disabled={!!invalid || create.isPending} className="w-full rounded-lg bg-amber-500 py-2 font-semibold text-white disabled:opacity-50">
          링크 만들기
        </button>
      </form>
      {create.error && <p role="alert" className="text-sm text-red-600">{create.error.message}</p>}
      {create.data && <IssuedUrl key={create.data.linkId} url={create.data.url} />}

      {links.error && <p role="alert" className="text-sm text-red-600">{links.error.message}</p>}
      {revoke.error && <p role="alert" className="text-sm text-red-600">{revoke.error.message}</p>}
      {links.data?.length === 0 && <p className="text-sm text-gray-600">아직 만든 링크가 없어요.</p>}
      {!!links.data?.length && <p className="text-xs text-gray-500">만든 링크의 주소는 다시 볼 수 없어요. 잃어버렸다면 폐기하고 새로 만들어 주세요.</p>}
      <ul className="space-y-2">
        {links.data?.map((l) => {
          const status = linkStatus(l, now)
          return (
            <li key={l.linkId} className="space-y-1 rounded-lg border border-gray-200 p-3 text-sm">
              <p className="font-semibold">
                <span aria-hidden="true">{LINK_STATUS[status].symbol} </span>
                {LINK_STATUS[status].label}
              </p>
              <p>만료 {utcDateTime(l.expiresAt)}</p>
              {l.revokedAt && <p>폐기 {utcDateTime(l.revokedAt)}</p>}
              <p className="text-gray-600">
                열람 {l.accessCount}회{l.lastAccessedAt && ` · 마지막 ${utcDateTime(l.lastAccessedAt)}`}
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
