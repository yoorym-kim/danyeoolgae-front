import { useState, type ReactNode } from 'react'
import Icon from '../common/Icon'

interface Props {
  image: string | null
  title: string
  /** 영상 속 구간 */
  range: string
  /** 재생할 수 있을 때만 */
  onPlay?: () => void
  children: ReactNode
}

/** 장면 목록의 한 줄. 작은 사진 옆에 설명을 둔다. */
export default function SceneRow({ image, title, range, onPlay, children }: Props) {
  const [broken, setBroken] = useState('')
  const shot = image && image !== broken ? image : null
  return (
    <div className="flex gap-3 p-3">
      <div className="relative w-28 shrink-0 self-start overflow-hidden rounded-xl">
        {shot ? (
          <img src={shot} alt={`${range} 화면`} loading="lazy" onError={() => setBroken(shot)} className="aspect-video w-full bg-ink object-cover" />
        ) : (
          <p className="flex aspect-video items-center justify-center bg-violet/10 text-xs text-muted">{!onPlay && '사진 없음'}</p>
        )}
        {onPlay && (
          <button type="button" onClick={onPlay} className="absolute inset-0 flex items-center justify-center focus-visible:-outline-offset-4 focus-visible:outline-white">
            <span className="flex size-8 items-center justify-center rounded-full bg-ink/80 text-white"><Icon name="play" className="size-4" /></span>
            <span className="sr-only">{range} {title} 재생</span>
          </button>
        )}
      </div>
      <div className="min-w-0 space-y-1 text-sm">
        <p className="font-semibold">{title}</p>
        {children}
      </div>
    </div>
  )
}
