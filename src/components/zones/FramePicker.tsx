import { useEffect, useRef, useState } from 'react'

/** 배경으로 쓸 화면을 기기 안에서 만든다. 파일과 캡처한 화면은 서버로 보내지 않는다. */
export default function FramePicker({ onPick }: { onPick: (dataUrl: string) => void }) {
  const [video, setVideo] = useState<string>()
  const [ready, setReady] = useState(false)
  const [error, setError] = useState('')
  const videoRef = useRef<HTMLVideoElement>(null)

  useEffect(() => () => {
    if (video) URL.revokeObjectURL(video)
  }, [video])

  const open = (file: File) => {
    setError('')
    setReady(false)
    setVideo(undefined)
    if (file.type.startsWith('image/')) {
      const reader = new FileReader()
      reader.onload = () => onPick(reader.result as string)
      reader.onerror = () => setError('파일을 읽을 수 없어요')
      reader.readAsDataURL(file)
    } else {
      setVideo(URL.createObjectURL(file))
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
    <div className="space-y-2">
      <label className="block text-sm font-medium text-gray-700">
        배경 영상 또는 사진
        <input
          type="file"
          accept="video/*,image/*"
          onChange={(e) => {
            const file = e.target.files?.[0]
            if (file) open(file)
            e.target.value = ''
          }}
          className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2"
        />
      </label>
      <p className="text-xs text-gray-500">배경은 이 기기에서만 보여 주고 서버로 보내지 않아요.</p>
      {video && (
        <div className="space-y-2">
          <video
            ref={videoRef}
            src={video}
            controls
            muted
            playsInline
            preload="auto"
            onLoadedData={() => setReady(true)}
            onError={() => setError('이 브라우저에서 열 수 없는 영상이에요. 사진을 골라 주세요')}
            className="w-full rounded-lg bg-black"
          />
          <button type="button" onClick={capture} disabled={!ready} className="w-full rounded-lg border border-amber-500 py-2 text-sm font-semibold text-amber-600 disabled:opacity-50">
            이 장면을 배경으로 쓰기
          </button>
        </div>
      )}
      {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
    </div>
  )
}
