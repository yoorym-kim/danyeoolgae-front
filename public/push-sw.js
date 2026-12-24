// 서비스 워커(sw.js)가 불러오는 푸시 처리. 이 파일은 빌드를 거치지 않는다.

/** 알림이 여는 곳은 앱 안의 화면뿐이다. 다른 사이트 주소가 오면 홈을 연다. */
function appPath(value) {
  try {
    const url = new URL(value || '/', self.location.origin)
    return url.origin === self.location.origin ? url.pathname + url.search : '/'
  } catch {
    return '/'
  }
}

self.addEventListener('push', (event) => {
  let data = {}
  try {
    data = event.data?.json() ?? {}
  } catch {
    // 읽지 못해도 아래의 기본 알림은 띄운다. 띄우지 않으면 브라우저가 구독을 끊을 수 있다.
  }
  event.waitUntil(
    self.registration.showNotification(data.title || '다녀올개!', {
      body: data.body || '새 알림이 있어요.',
      icon: '/icon-192.png',
      lang: 'ko',
      tag: data.tag,
      data: { path: appPath(data.url) },
    }),
  )
})

async function open(path) {
  const tabs = await self.clients.matchAll({ type: 'window', includeUncontrolled: true })
  const tab = tabs.find((t) => t.focused) ?? tabs.find((t) => t.visibilityState === 'visible') ?? tabs[0]
  if (!tab) return self.clients.openWindow(path)
  await tab.focus()
  // 새로 불러오면 올리던 영상이 끊기므로 열린 화면이 스스로 옮기게 한다.
  tab.postMessage({ type: 'open', path })
}

self.addEventListener('notificationclick', (event) => {
  event.notification.close()
  event.waitUntil(open(appPath(event.notification.data?.path)))
})
