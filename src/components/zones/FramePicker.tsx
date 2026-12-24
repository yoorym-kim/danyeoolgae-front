import { useEffect, useRef, useState } from 'react'
import FileField from '../common/FileField'

interface Props {
  onPick: (dataUrl: string) => void
  /** 처음부터 틀어 줄 영상. 직접 재생해 장면을 고르게 할 때 쓴다 */
  playing?: File
}

/** 배경으로 쓸 화면을 기기 안에서 만든다. 파일과 캡처한 화면은 서버로 보내지 않는다. */
export default function FramePicker({ onPick, playing }: Props) {
  const [video, setVideo] = useState(playing)
  const [ready, setReady] = useState(false)
  const [name, setName] = useState<string>()
  const [error, setError] = useState('')
  const videoRef = useRef<HTMLVideoElement>(null)

  useEffect(() => {
    if (!video) return
    const url = URL.createObjectURL(video)
    videoRef.current!.src = url
    return () => URL.revokeObjectURL(url)
  }, [video])

  const open = (file: File) => {
    setName(file.name)
    setError('')
    setReady(false)
    setVideo(undefined)
    if (file.type.startsWith('image/')) {
      const reader = new FileReader()
      reader.onload = () => onPick(reader.result as string)
      reader.onerror = () => setError('파일을 읽을 수 없어요')
      reader.readAsDataURL(file)
    } else {
      setVideo(file)
    }
  }

  const capture = () => {
    const source = videoRef.current
    if (!source?.videoWidth) return
    const canvas = document.createElement('canvas')
    canvas.width = source.videoWidth
    canvas.height = source.videoHeight
    canvas.getContext('2d')!.drawImage(source, 0, 0)
    onPick(canvas.toDataURL('image/jpeg', 0.85))
    setVideo(undefined)
  }

  return (
    <div className="space-y-4">
      {video && (
        <div className="space-y-2">
          <video
            ref={videoRef}
            controls
            muted
            playsInline
            preload="auto"
            onLoadedData={() => setReady(true)}
            onError={() => setError('이 브라우저에서 열 수 없는 영상이에요. 사진을 골라 주세요')}
            className="w-full rounded-2xl bg-ink"
          />
          <button type="button" onClick={capture} disabled={!ready} className="btn-soft w-full">
            이 장면을 배경으로 쓰기
          </button>
        </div>
      )}
      <FileField label={playing ? '다른 영상이나 사진 쓰기' : '배경 영상 또는 사진'} accept="video/*,image/*" fileName={name} onPick={open} hint="배경은 이 기기에서만 보여 주고 서버로 보내지 않아요." />
      {error && <p role="alert" className="text-sm text-danger">{error}</p>}
    </div>
  )
}
