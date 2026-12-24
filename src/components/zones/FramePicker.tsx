import { useEffect, useRef, useState } from 'react'
import { toFrame } from '../../utils/video'
import FileField from '../common/FileField'

interface Props {
  onPick: (dataUrl: string) => void
  /** 처음부터 틀어 줄 영상. 직접 재생해 장면을 고르게 할 때 쓴다 */
  playing?: File
  label?: string
}

/** 배경으로 쓸 화면을 기기 안에서 만든다. 고른 파일은 보내지 않고, 만든 화면 한 장만 구역을 저장할 때 함께 저장한다. */
export default function FramePicker({ onPick, playing, label = '배경 영상 또는 사진' }: Props) {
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
      createImageBitmap(file).then(
        (image) => {
          onPick(toFrame(image, image.width, image.height))
          image.close()
        },
        () => setError('열 수 없는 사진이에요. 다른 사진을 골라 주세요'),
      )
    } else {
      setVideo(file)
    }
  }

  const capture = () => {
    const source = videoRef.current
    if (!source?.videoWidth) return
    onPick(toFrame(source, source.videoWidth, source.videoHeight))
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
      <FileField label={playing ? '다른 영상이나 사진 쓰기' : label} accept="video/*,image/*" fileName={name} onPick={open} hint="고른 화면 한 장은 구역과 함께 저장해 다음에 다시 보여 드려요." />
      {error && <p role="alert" className="text-sm text-danger">{error}</p>}
    </div>
  )
}
