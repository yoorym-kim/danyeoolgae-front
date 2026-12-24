interface Props {
  src: string
  label: string
  startSec: number
  endSec: number
  onPlay: () => void
  onError: () => void
  className?: string
}

/** 외출 영상에서 한 구간만 재생한다. */
export default function ScenePlayer({ src, label, startSec, endSec, onPlay, onError, className = '' }: Props) {
  return (
    <video
      src={src}
      controls
      autoPlay
      muted
      playsInline
      aria-label={label}
      onPlaying={onPlay}
      onLoadedMetadata={(e) => { e.currentTarget.currentTime = startSec }}
      // 구간 끝에서 한 번 멈춘다. 이어서 보려면 다시 재생하면 된다.
      onTimeUpdate={(e) => {
        const v = e.currentTarget
        if (!v.dataset.stopped && v.currentTime >= endSec) {
          v.dataset.stopped = 'y'
          v.pause()
        }
      }}
      onError={onError}
      className={`aspect-video w-full bg-ink object-contain ${className}`}
    />
  )
}
