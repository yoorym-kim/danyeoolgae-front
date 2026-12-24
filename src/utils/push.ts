import { addPushSubscription, deletePushSubscription, getPushKey } from '../lib/api/push'

/** 이 기기에서 켰을 때 서버가 준 구독 번호. 값이 있으면 켜 둔 것으로 본다. */
const PUSH_KEY = 'dyg.push'
const WAIT_MS = 5000

export type PushSupport = 'ok' | 'install' | 'unsupported'

/** 아이폰과 아이패드는 홈 화면에 설치해야 푸시를 받을 수 있다. */
export function pushSupport(env: { hasPush: boolean; ios: boolean; installed: boolean }): PushSupport {
  if (env.hasPush) return 'ok'
  return env.ios && !env.installed ? 'install' : 'unsupported'
}

export const devicePushSupport = () =>
  pushSupport({
    hasPush: 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window,
    // 아이패드는 자신을 맥이라고 알린다.
    ios: /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.userAgent.includes('Mac') && navigator.maxTouchPoints > 1),
    installed: window.matchMedia('(display-mode: standalone)').matches,
  })

const toBase64Url = (bytes: ArrayBuffer) =>
  btoa(String.fromCharCode(...new Uint8Array(bytes))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')

/** 서버 키가 바뀌었으면 예전 키로 만든 구독으로는 보낼 수 없다. */
export const sameKey = (used: ArrayBuffer | null | undefined, publicKey: string) =>
  !used || toBase64Url(used) === publicKey.replace(/=+$/, '')

const within = <T>(work: Promise<T>, ms = WAIT_MS) =>
  Promise.race([work, new Promise<never>((_, reject) => setTimeout(() => reject(new Error('준비가 덜 됐어요. 화면을 새로 고친 뒤 다시 눌러 주세요.')), ms))])

const saved = () => Number(localStorage.getItem(PUSH_KEY)) || null
const current = async () => (await navigator.serviceWorker.getRegistration())?.pushManager.getSubscription()

/** 브라우저에서 구독하고 지금 로그인한 사람의 것으로 등록한다. */
async function register(publicKey: string) {
  const { pushManager } = await within(navigator.serviceWorker.ready)
  let subscription = await pushManager.getSubscription()
  if (subscription && !sameKey(subscription.options.applicationServerKey, publicKey)) {
    await subscription.unsubscribe()
    subscription = null
  }
  subscription ??= await pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: publicKey })
  const { endpoint, keys } = subscription.toJSON()
  const { subscriptionId } = await addPushSubscription({ endpoint: endpoint!, p256dh: keys!.p256dh, auth: keys!.auth })
  localStorage.setItem(PUSH_KEY, String(subscriptionId))
}

export const isPushOn = async () => devicePushSupport() === 'ok' && Notification.permission === 'granted' && saved() !== null && !!(await current())

/** 단추를 눌렀을 때만 부른다. 허용하지 않으면 켜지 않는다. */
export async function turnOnPush(publicKey: string) {
  if ((await Notification.requestPermission()) === 'granted') await register(publicKey)
}

/** 이 기기의 구독을 지운다. 서버에 알리지 못해도 브라우저 구독은 끊어서 더 오지 않게 한다. */
export async function turnOffPush() {
  const id = saved()
  if (id === null || devicePushSupport() !== 'ok') return
  localStorage.removeItem(PUSH_KEY)
  const results = await within(Promise.allSettled([deletePushSubscription(id), current().then((s) => s?.unsubscribe())]))
  // 둘 중 하나만 되어도 이 기기로는 오지 않는다.
  if (results.every((r) => r.status === 'rejected')) throw new Error('푸시를 끄지 못했어요. 잠시 후 다시 시도해 주세요.')
}

/** 켜 둔 기기면 앱을 열 때 다시 등록한다. 다른 사람이 로그인했거나 브라우저가 구독을 바꿨어도 이어서 받는다. */
export async function renewPush() {
  if (saved() === null || devicePushSupport() !== 'ok') return
  if (Notification.permission !== 'granted') return turnOffPush()
  const { publicKey } = await getPushKey()
  if (publicKey) await register(publicKey)
}

/** 서비스 워커가 알려 준 열 화면. 앱 안의 경로가 아니면 무시한다. */
export function openPath(data: unknown) {
  const { type, path } = (data ?? {}) as { type?: unknown; path?: unknown }
  return type === 'open' && typeof path === 'string' && /^\/(?![/\\])/.test(path) ? path : null
}
