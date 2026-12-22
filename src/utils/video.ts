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
