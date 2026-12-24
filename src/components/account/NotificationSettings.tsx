import { useNotificationSettings, useUpdateNotificationSettings } from '../../hooks/useNotifications'

const KINDS = [
  { key: 'analysis', label: '분석 결과', hint: '영상 분석이 끝나거나 실패했을 때' },
  { key: 'deviation', label: '평소와 다른 기록', hint: '평소 기록과 차이가 컸을 때' },
] as const

/** 받을 알림 종류. 바꾸면 바로 저장한다. */
export default function NotificationSettings() {
  const { data, error } = useNotificationSettings()
  const update = useUpdateNotificationSettings()
  const problem = update.error ?? error
  return (
    <section className="card space-y-3 p-5">
      <h2 className="heading">알림 설정</h2>
      {data && (
        <ul className="divide-y divide-line">
          {KINDS.map(({ key, label, hint }) => (
            <li key={key}>
              <label className="flex cursor-pointer items-center gap-3 py-3">
                <span className="min-w-0 flex-1">
                  <span className="block font-semibold">{label}</span>
                  <span className="block text-sm text-muted">{hint}</span>
                </span>
                <input type="checkbox" checked={data[key]} disabled={update.isPending} onChange={(e) => update.mutate({ ...data, [key]: e.target.checked })} />
              </label>
            </li>
          ))}
        </ul>
      )}
      {problem && <p role="alert" className="text-sm text-danger">{problem.message}</p>}
      <p className="text-xs text-muted">꺼도 이미 받은 알림은 남아 있고, 리포트는 외출 기록에서 볼 수 있어요.</p>
    </section>
  )
}
