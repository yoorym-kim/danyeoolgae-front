import { useQueryClient } from '@tanstack/react-query'
import { useRef, useState } from 'react'
import { recordView } from '../../lib/api/sessions'
import { useEvidence } from '../../hooks/useSession'
import type { EvidenceMoment } from '../../types/report'
import { clock, REASON_LABEL } from '../../utils/report'
import { shortDate } from '../../utils/progress'
import Icon from '../common/Icon'
import Loading from '../common/Loading'
import Section from '../common/Section'

const frame = 'aspect-video w-full bg-ink object-cover'

function Moment({ moment, videoUrl, onPlay }: { moment: EvidenceMoment; videoUrl: string | null; onPlay: () => void }) {
  const { reasons, startSec, endSec, zone, snapshotUrl } = moment
  const [playing, setPlaying] = useState(false)
  const [brokenVideo, setBrokenVideo] = useState(false)
  const [brokenShot, setBrokenShot] = useState(false)
  const player = useRef<HTMLVideoElement>(null)
  const range = `${clock(startSec)} ~ ${clock(endSec)}`
  const video = videoUrl && !brokenVideo ? videoUrl : null
  const shot = snapshotUrl && !brokenShot ? snapshotUrl : null
  const title = reasons.map((r) => REASON_LABEL[r]).join(' · ')

  return (
    <li className="inset overflow-hidden">
      {playing && video ? (
        <video
          ref={player}
          src={video}
          controls
          autoPlay
          muted
          playsInline
          aria-label={`${title} ${range}`}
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
          onError={() => { setBrokenVideo(true); setPlaying(false) }}
          className={`${frame} object-contain`}
        />
      ) : (
        <div className="relative">
          {shot ? (
            <img src={shot} alt={`${range} 화면`} loading="lazy" onError={() => setBrokenShot(true)} className={frame} />
          ) : video ? (
            // 캡처가 없으면 영상의 그 시각 화면을 대신 보여 준다.
            <video src={`${video}#t=${startSec}`} preload="metadata" muted playsInline tabIndex={-1} aria-hidden="true" onError={() => setBrokenVideo(true)} className={frame} />
          ) : (
            <p className="flex aspect-video items-center justify-center bg-lilac p-4 text-center text-sm text-muted">이 구간의 화면을 볼 수 없어요</p>
          )}
          {video && (
            <button type="button" onClick={() => setPlaying(true)} className="group absolute inset-0 flex items-center justify-center focus-visible:-outline-offset-4 focus-visible:outline-white">
              <span className="flex size-14 items-center justify-center rounded-full bg-ink/80 text-white transition-transform group-hover:scale-110">
                <Icon name="play" className="size-6" />
              </span>
              <span className="sr-only">{title} 재생</span>
            </button>
          )}
          <span className="pointer-events-none absolute bottom-2 left-2 rounded-full bg-ink/85 px-2 py-1 text-xs font-semibold text-white">{range}</span>
        </div>
      )}
      <div className="space-y-2 p-4">
        <ul className="space-y-1 text-sm font-semibold">
          {reasons.map((r) => <li key={r}>{REASON_LABEL[r]}</li>)}
        </ul>
        {zone && <p className="text-xs text-muted">{zone}에서</p>}
        {brokenVideo && <p role="status" className="text-xs text-muted">영상은 이 브라우저에서 재생할 수 없어요.</p>}
      </div>
    </li>
  )
}

/** 점수와 지표가 영상의 어느 구간에서 나왔는지 보여 준다. */
export default function EvidenceMoments({ sessionId, petId }: { sessionId: number; petId?: number }) {
  const { data, error } = useEvidence(sessionId, true, petId)
  const qc = useQueryClient()
  const logged = useRef(false)
  /** 열람 기록은 부가 정보라 실패해도 알리지 않는다. 이 화면을 여는 동안 한 번만 보낸다. */
  const onPlay = () => {
    if (logged.current) return
    logged.current = true
    recordView(sessionId).then(() => qc.invalidateQueries({ queryKey: ['views'] }), () => { logged.current = false })
  }
  return (
    <Section title="이렇게 판단한 장면">
      {error ? (
        <p role="alert" className="text-sm text-danger">{error.message}</p>
      ) : !data ? (
        <Loading />
      ) : !data.moments.length ? (
        <p className="text-sm text-muted">아이가 화면에 거의 보이지 않아 고를 장면이 없어요. 아이가 자주 머무는 곳이 가려지지 않게 카메라를 옮겨 보세요.</p>
      ) : (
        <>
          <p className="text-xs text-muted">
            {data.videoDeleted
              ? '보관 기간이 지나 영상과 캡처를 지웠어요. 분석 결과는 그대로 볼 수 있어요.'
              : `장면을 누르면 그 구간의 영상이 재생돼요. 영상은 ${shortDate(data.videoExpiresAt.slice(0, 10))}에 지워져요.`}
          </p>
          <ul className={`grid gap-6 sm:grid-cols-2 ${data.moments.length > 2 ? 'lg:grid-cols-3' : ''}`}>
            {data.moments.map((m) => <Moment key={`${m.startSec}-${m.endSec}`} moment={m} videoUrl={data.videoUrl} onPlay={onPlay} />)}
          </ul>
        </>
      )}
    </Section>
  )
}
