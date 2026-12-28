const RELOAD_WINDOW_MS = 10_000

// 설치형 웹앱은 저장해 둔 화면을 먼저 보여 준다. 새로 배포한 뒤 처음 열면 예전 화면이 나오므로 새 버전으로 한 번 바꾼다.
// 화면을 연 직후에만 바꾼다. 다른 탭에서 새 버전을 받았을 때 이 탭의 업로드나 입력이 끊기지 않게 하기 위해서다.
export function reloadOnUpdate(
  sw: Pick<ServiceWorkerContainer, 'controller' | 'addEventListener'> | undefined = navigator.serviceWorker,
  reload: () => void = () => window.location.reload(),
  elapsed: () => number = () => performance.now(),
) {
  if (!sw?.controller) return // 처음 방문은 이미 최신 화면이다
  sw.addEventListener('controllerchange', () => elapsed() < RELOAD_WINDOW_MS && reload(), { once: true })
}

const RETRY_KEY = 'dyg.pageRetry'

/** 새로 배포하면 예전 화면이 찾는 파일이 사라진다. 새로 불러와도 되면 불러오고, 방금 불러왔거나 영상을 올리는 중이면 false를 준다. */
export function reloadForPage(
  busy: boolean,
  storage: Pick<Storage, 'getItem' | 'setItem'> = sessionStorage,
  reload: () => void = () => window.location.reload(),
  now = Date.now(),
) {
  if (busy || now - Number(storage.getItem(RETRY_KEY)) < RELOAD_WINDOW_MS) return false
  storage.setItem(RETRY_KEY, String(now))
  reload()
  return true
}
