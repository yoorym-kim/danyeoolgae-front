import { useState, type ReactNode } from 'react'
import type { SharedClip } from '../../types/share'
import { clock, dateTime, REASON_LABEL } from '../../utils/report'
import GradeBadge from '../report/GradeBadge'

/** 외출 하나의 대표 장면. children은 사진 아래에 두는 버튼이나 고르는 칸이다. */
export default function ClipCard({ clip, children }: { clip: SharedClip; children?: ReactNode }) {
  const [broken, setBroken] = useState(false)
  const reason = REASON_LABEL[clip.reason]
  return (
    <li className="inset flex flex-col overflow-hidden print:break-inside-avoid">
      <div className="relative">
        {broken ? (
          <p className="flex aspect-video items-center justify-center bg-violet/10 text-sm text-muted">사진을 불러오지 못했어요</p>
        ) : (
          <img src={clip.imageUrl} alt={`${dateTime(clip.startedAt)} 외출, ${reason}`} onError={() => setBroken(true)} className="aspect-video w-full bg-ink object-cover" />
        )}
        <span className="absolute bottom-2 left-2 rounded-full bg-ink/85 px-2 py-1 text-xs font-semibold text-white">{clock(clip.startSec)} ~ {clock(clip.endSec)}</span>
      </div>
      <div className="flex grow flex-col gap-2 p-4 text-sm">
        <p className="flex flex-wrap items-center gap-2"><GradeBadge grade={clip.grade} /><b>{clip.anxietyIndex}점</b></p>
        <p className="font-semibold">{reason}</p>
        <p className="text-xs text-muted">{dateTime(clip.startedAt)}{clip.zone && ` · ${clip.zone}에서`}</p>
        {children}
      </div>
    </li>
  )
}
