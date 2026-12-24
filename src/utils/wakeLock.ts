let wanted = false
let lock: WakeLockSentinel | null = null

async function request() {
  if (!wanted || lock || globalThis.document?.visibilityState !== 'visible' || !navigator.wakeLock) return
  try {
    const next = await navigator.wakeLock.request('screen')
    if (!wanted) return void next.release()
    lock = next
    // 다른 앱으로 가면 브라우저가 풀어 버린다.
    next.addEventListener('release', () => { if (lock === next) lock = null })
  } catch {
    // 절전 모드 등으로 거절되면 화면이 꺼질 수 있을 뿐이다.
  }
}

/** 켜 두는 동안 화면이 저절로 꺼지지 않게 한다. 화면이 꺼지면 휴대폰이 전송을 멈춘다. */
export function keepAwake(on: boolean) {
  if (on === wanted) return
  wanted = on
  if (on) void request()
  else {
    void lock?.release()
    lock = null
  }
}

globalThis.document?.addEventListener('visibilitychange', () => void request())
