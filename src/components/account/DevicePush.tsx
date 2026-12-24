import { usePushKey, usePushOn, useTogglePush } from '../../hooks/usePush'
import { devicePushSupport } from '../../utils/push'

/** 이 기기에서 푸시를 받을지. 받을 수 없으면 까닭과 방법을 적는다. */
export default function DevicePush() {
  const support = devicePushSupport()
  const key = usePushKey(support === 'ok')
  const on = usePushOn()
  const toggle = useTogglePush()
  const publicKey = key.data?.publicKey ?? null
  const denied = support === 'ok' && Notification.permission === 'denied'

  let hint = '앱을 닫아 두어도 이 기기로 알려 드려요'
  if (support === 'install') hint = '아이폰과 아이패드는 공유 버튼에서 ‘홈 화면에 추가’를 누르고, 추가한 앱에서 켜 주세요'
  else if (support === 'unsupported') hint = '이 브라우저에서는 푸시를 받을 수 없어요. 알림은 앱에서 볼 수 있어요'
  else if (denied) hint = '이 사이트의 알림이 막혀 있어요. 브라우저 설정에서 알림을 허용한 뒤 다시 열어 주세요'
  else if (!key.isPending && !publicKey) hint = '지금은 푸시를 보낼 수 없어요. 알림은 앱에서 볼 수 있어요'
  else if (toggle.isSuccess && toggle.variables && !on.isFetching && !on.data) hint = '알림을 허용해야 받을 수 있어요. 다시 누르고 허용을 골라 주세요'

  const usable = support === 'ok' && !denied && (publicKey !== null || on.data)
  return (
    <div>
      <label className={`flex items-center gap-3 py-3 ${usable ? 'cursor-pointer' : 'cursor-not-allowed'}`}>
        <span className="min-w-0 flex-1">
          <span className="block font-semibold">이 기기에서 푸시 받기</span>
          <span className="block text-sm text-muted">{hint}</span>
        </span>
        <input
          type="checkbox"
          checked={!!on.data}
          disabled={!usable || on.isPending || toggle.isPending}
          onChange={(e) => toggle.mutate(e.target.checked ? publicKey : null)}
          className="disabled:opacity-35"
        />
      </label>
      {toggle.error && <p role="alert" className="pb-3 text-sm text-danger">{toggle.error.message}</p>}
    </div>
  )
}
