import DevicePush from './DevicePush'
import QuietHours from './QuietHours'
import { useNotificationSettings, useUpdateNotificationSettings } from '../../hooks/useNotifications'

const KINDS = [
  { key: 'analysis', label: '분석 결과', hint: '영상 분석이 끝나거나 실패했을 때' },
  { key: 'deviation', label: '평소와 다른 기록', hint: '평소 기록과 차이가 컸을 때' },
  { key: 'digest', label: '하루 요약', hint: '분석을 마친 외출이 있는 날 저녁 8시에 한 번' },
] as const

/** 카메라를 켜 두고 바로 지켜보는 기능이 생기면 고를 수 있다. */
const LATER = [
  { label: '실시간 불안 신호', hint: '외출하는 동안 불안 신호가 이어질 때 바로' },
  { label: '카메라 연결 끊김', hint: '지켜보던 카메라가 꺼지거나 끊겼을 때' },
]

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
                <input type="checkbox" checked={data[key] ?? false} disabled={update.isPending} onChange={(e) => update.mutate({ ...data, [key]: e.target.checked })} />
              </label>
            </li>
          ))}
          {LATER.map(({ label, hint }) => (
            <li key={label}>
              <label className="flex cursor-not-allowed items-center gap-3 py-3">
                <span className="min-w-0 flex-1 opacity-55">
                  <span className="block font-semibold">{label}</span>
                  <span className="block text-sm">{hint}</span>
                </span>
                <span className="tag bg-lilac text-muted">확장 예정</span>
                <input type="checkbox" disabled className="opacity-35" />
              </label>
            </li>
          ))}
        </ul>
      )}
      <div className="divide-y divide-line border-t border-line">
        <DevicePush />
        {data && <QuietHours quietStart={data.quietStart ?? null} quietEnd={data.quietEnd ?? null} disabled={update.isPending} onChange={(quiet) => update.mutate({ ...data, ...quiet })} />}
      </div>
      {problem && <p role="alert" className="text-sm text-danger">{problem.message}</p>}
      <p className="text-xs text-muted">꺼도 이미 받은 알림은 남아 있고, 리포트는 외출 기록에서 볼 수 있어요.</p>
    </section>
  )
}
