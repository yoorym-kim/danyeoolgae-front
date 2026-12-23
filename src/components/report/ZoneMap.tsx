import { useState } from 'react'
import type { SessionEvidence, ZoneStay } from '../../types/report'
import type { Point } from '../../types/zone'
import { center, toSvg } from '../../utils/zones'

/** 이번 영상의 한 장면 위에 분석에 쓴 구역을 겹친다. 오래 머문 구역일수록 진하다. 보여 줄 화면이 없으면 그리지 않는다. */
export default function ZoneMap({ evidence, stay }: { evidence: SessionEvidence; stay: ZoneStay[] }) {
  const { zones, moments, videoUrl } = evidence
  const [brokenShot, setBrokenShot] = useState(false)
  const [brokenVideo, setBrokenVideo] = useState(false)
  const shot = brokenShot ? undefined : moments.find((m) => m.snapshotUrl)?.snapshotUrl
  const video = !shot && !brokenVideo ? videoUrl : null
  if (!zones.length || (!shot && !video)) return null
  const longest = Math.max(...stay.map((s) => s.seconds), 1)
  const share = (name: string) => (stay.find((s) => s.zone === name)?.seconds ?? 0) / longest

  return (
    <figure className="relative mx-auto w-fit overflow-hidden pixel-clip bg-ink">
      {shot ? (
        <img src={shot} alt={`이번 영상에서 나눈 구역: ${zones.map((z, i) => `${i + 1}. ${z.name}`).join(', ')}`} onError={() => setBrokenShot(true)} className="block max-h-96 max-w-full" />
      ) : (
        <video src={`${video}#t=1`} preload="metadata" muted playsInline tabIndex={-1} aria-label="이번 영상에서 나눈 구역" onError={() => setBrokenVideo(true)} className="pointer-events-none block max-h-96 max-w-full" />
      )}
      <svg aria-hidden="true" viewBox="0 0 1 1" preserveAspectRatio="none" className="absolute inset-0 size-full">
        {zones.map((z, i) => (
          <polygon key={i} points={toSvg(z.polygon as Point[])} vectorEffect="non-scaling-stroke" className="fill-grape stroke-white stroke-2" fillOpacity={0.15 + 0.45 * share(z.name)} />
        ))}
      </svg>
      {zones.map((z, i) => {
        const [x, y] = center(z.polygon as Point[])
        return (
          <span key={i} aria-hidden="true" style={{ left: `${x * 100}%`, top: `${y * 100}%` }} className="absolute -translate-1/2 whitespace-nowrap pixel-clip-sm bg-white/90 px-2.5 py-0.5 text-xs font-bold">{i + 1}. {z.name}</span>
        )
      })}
    </figure>
  )
}
