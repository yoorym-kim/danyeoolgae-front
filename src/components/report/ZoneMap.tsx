import { useState } from 'react'
import { duration } from '../../utils/report'
import type { SessionEvidence, ZoneStay } from '../../types/report'
import type { Point } from '../../types/zone'
import { center, toSvg, zoneColor } from '../../utils/zones'

/** 이번 영상의 한 장면 위에 분석에 쓴 구역을 겹친다. 구역마다 색을 다르게 하고 머문 시간을 적는다. 보여 줄 화면이 없으면 그리지 않는다. */
export default function ZoneMap({ evidence, stay }: { evidence: SessionEvidence; stay: ZoneStay[] }) {
  const { zones, moments, videoUrl } = evidence
  const [brokenShot, setBrokenShot] = useState(false)
  const [brokenVideo, setBrokenVideo] = useState(false)
  const shot = brokenShot ? undefined : moments.find((m) => m.snapshotUrl)?.snapshotUrl
  const video = !shot && !brokenVideo ? videoUrl : null
  if (!zones.length || (!shot && !video)) return null

  return (
    <figure className="print:hidden relative mx-auto w-fit overflow-hidden rounded-2xl bg-ink">
      {shot ? (
        <img src={shot} alt={`이번 영상에서 나눈 구역: ${zones.map((z, i) => `${i + 1}. ${z.name}`).join(', ')}`} onError={() => setBrokenShot(true)} className="block max-h-96 max-w-full" />
      ) : (
        <video src={`${video}#t=1`} preload="metadata" muted playsInline tabIndex={-1} aria-label="이번 영상에서 나눈 구역" onError={() => setBrokenVideo(true)} className="pointer-events-none block max-h-96 max-w-full" />
      )}
      <svg aria-hidden="true" viewBox="0 0 1 1" preserveAspectRatio="none" className="absolute inset-0 size-full">
        {zones.map((z, i) => (
          <polygon key={i} points={toSvg(z.polygon as Point[])} vectorEffect="non-scaling-stroke" fill={zoneColor(i)} stroke={zoneColor(i)} fillOpacity="0.28" strokeWidth="3" strokeLinejoin="round" />
        ))}
      </svg>
      {zones.map((z, i) => {
        const [x, y] = center(z.polygon as Point[])
        const seconds = stay.find((s) => s.zone === z.name)?.seconds
        return (
          <span key={i} aria-hidden="true" style={{ left: `clamp(4rem, ${x * 100}%, 100% - 4rem)`, top: `${y * 100}%` }} className="absolute -translate-1/2 whitespace-nowrap rounded-full bg-white px-2.5 py-1 text-xs font-semibold text-muted shadow-md shadow-ink/15">{i + 1}. {z.name}{seconds !== undefined && <b className="text-ink"> {duration(seconds)}</b>}</span>
        )
      })}
    </figure>
  )
}
