/** 브라우저에서 영상 길이(초)를 읽는다. 열 수 없는 형식이면 null. */
export function readDuration(file: Blob): Promise<number | null> {
  return new Promise((resolve) => {
    const video = document.createElement('video')
    const url = URL.createObjectURL(file)
    let timer = 0
    const done = (value: number | null) => {
      clearTimeout(timer)
      video.onloadedmetadata = video.onerror = null
      video.removeAttribute('src')
      URL.revokeObjectURL(url)
      resolve(value)
    }
    // 일부 브라우저는 열 수 없는 파일에 아무 이벤트도 보내지 않는다.
    timer = window.setTimeout(() => done(null), 5000)
    video.preload = 'metadata'
    video.onloadedmetadata = () => done(Number.isFinite(video.duration) ? video.duration : null)
    video.onerror = () => done(null)
    video.src = url
  })
}

/** 캡처한 화면의 긴 변(px). 서버에 저장할 수 있는 크기로 줄인다 */
const MAX_SIDE = 1280

/** 영상이나 사진을 배경으로 쓸 그림(data URL)으로 옮긴다. */
export function toFrame(source: CanvasImageSource, width: number, height: number) {
  const scale = Math.min(1, MAX_SIDE / Math.max(width, height))
  const canvas = document.createElement('canvas')
  canvas.width = Math.round(width * scale)
  canvas.height = Math.round(height * scale)
  canvas.getContext('2d')!.drawImage(source, 0, 0, canvas.width, canvas.height)
  return canvas.toDataURL('image/jpeg', 0.85)
}

/** 보안 설정이 data 주소로 보내는 요청을 막으므로 직접 바꾼다. */
export function dataUrlToBlob(dataUrl: string) {
  const [head, body] = dataUrl.split(',')
  return new Blob([Uint8Array.from(atob(body), (c) => c.charCodeAt(0))], { type: head.slice(5).split(';')[0] })
}

/** 영상에서 배경으로 쓸 한 장면을 뽑는다. 기기 안에서만 처리하고, 열 수 없는 형식이면 null. */
export function captureFrame(file: Blob, atSec = 1): Promise<string | null> {
  return new Promise((resolve) => {
    const video = document.createElement('video')
    const url = URL.createObjectURL(file)
    let timer = 0
    const done = (value: string | null) => {
      clearTimeout(timer)
      video.onloadeddata = video.onseeked = video.onerror = null
      video.removeAttribute('src')
      URL.revokeObjectURL(url)
      resolve(value)
    }
    const draw = () => {
      // 소리만 있거나 그림을 풀 수 없는 영상은 크기가 0이다.
      if (!video.videoWidth) return done(null)
      done(toFrame(video, video.videoWidth, video.videoHeight))
    }
    timer = window.setTimeout(() => done(null), 15_000)
    video.muted = true
    video.playsInline = true
    video.preload = 'auto'
    video.onseeked = draw
    video.onloadeddata = () => {
      video.pause()
      const at = Math.min(atSec, (video.duration || 0) / 2)
      if (Number.isFinite(at) && at > 0) video.currentTime = at
      else draw()
    }
    video.onerror = () => done(null)
    video.src = url
    // 휴대폰 브라우저는 데이터를 아끼려고 재생하기 전에는 화면을 읽지 않아 소리 없이 재생했다가 멈춘다. 막히면 읽히는지만 기다린다.
    video.play().catch(() => undefined)
  })
}
