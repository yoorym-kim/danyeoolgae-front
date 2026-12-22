import { useRef, useState } from 'react'
import { useEvidence } from '../../hooks/useSession'
import type { EvidenceMoment } from '../../types/report'
import { clock, REASON_LABEL } from '../../utils/report'
import { shortDate } from '../../utils/progress'
import Icon from '../common/Icon'

const frame = 'aspect-video w-full bg-plum object-cover'

function Moment({ moment, videoUrl }: { moment: EvidenceMoment; videoUrl: string | null }) {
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
    <li className="overflow-hidden rounded-3xl border border-line">
      {playing && video ? (
        <video
          ref={player}
          src={video}
          controls
          autoPlay
          muted
          playsInline
          aria-label={`${title} ${range}`}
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
            <p className="flex aspect-video items-center justify-center bg-plum-soft p-4 text-center text-sm text-mauve">이 구간의 화면을 볼 수 없어요</p>
          )}
          {video && (
            <button type="button" onClick={() => setPlaying(true)} className="group absolute inset-0 flex items-center justify-center focus-visible:-outline-offset-4 focus-visible:outline-cream">
              <span className="flex size-14 items-center justify-center rounded-full bg-plum/80 text-cream transition-transform group-hover:scale-110">
                <Icon name="play" className="ml-0.5 size-7" />
              </span>
              <span className="sr-only">{title} 재생</span>
            </button>
          )}
          <span className="pointer-events-none absolute bottom-2 left-2 rounded-lg bg-plum/85 px-2 py-1 text-xs font-semibold text-cream">{range}</span>
        </div>
      )}
      <div className="space-y-2 p-4">
        <ul className="space-y-1 text-sm font-semibold">
          {reasons.map((r) => <li key={r}>{REASON_LABEL[r]}</li>)}
        </ul>
        {zone && <p className="text-xs text-mauve">{zone}에서</p>}
        {brokenVideo && <p role="status" className="text-xs text-mauve">영상은 이 브라우저에서 재생할 수 없어요.</p>}
      </div>
    </li>
  )
}

/** 점수와 지표가 영상의 어느 구간에서 나왔는지 보여 준다. */
export default function EvidenceMoments({ sessionId, petId }: { sessionId: number; petId?: number }) {
  const { data, error } = useEvidence(sessionId, true, petId)
  return (
    <section className="card space-y-3 p-5">
      <h2 className="heading">이렇게 판단한 장면</h2>
      {error ? (
        <p role="alert" className="text-sm text-danger">{error.message}</p>
      ) : !data ? (
        <p className="text-sm text-mauve">불러오는 중…</p>
      ) : !data.moments.length ? (
        <p className="text-sm text-mauve">따로 짚어 볼 장면이 없었어요.</p>
      ) : (
        <>
          <p className="text-xs text-mauve">
            {data.videoDeleted
              ? '보관 기간이 지나 영상과 캡처를 지웠어요. 분석 결과는 그대로 볼 수 있어요.'
              : `장면을 누르면 그 구간의 영상이 재생돼요. 영상은 ${shortDate(data.videoExpiresAt.slice(0, 10))}에 지워져요.`}
          </p>
          <ul className={`grid gap-4 sm:grid-cols-2 ${data.moments.length > 2 ? 'lg:grid-cols-3' : ''}`}>
            {data.moments.map((m) => <Moment key={`${m.startSec}-${m.endSec}`} moment={m} videoUrl={data.videoUrl} />)}
          </ul>
        </>
      )}
    </section>
  )
}
