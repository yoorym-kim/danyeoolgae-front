import { useState } from 'react'
import type { PetFace } from '../../types/pet'
import { breedLook } from '../../utils/pet'

/** 사진이 없을 때 품종에 맞춰 그리는 얼굴 */
function BreedFace({ breed, className }: { breed: string | null | undefined; className: string }) {
  const { ears, fur, accent } = breedLook(breed)
  return (
    <svg aria-hidden="true" viewBox="0 0 64 64" className={`bg-coral-soft ${className}`}>
      <ellipse cx="32" cy="66" rx="19" ry="15" fill={fur} />
      {ears === 'up' && <path d="M15 27 15.5 10c.4-3 3-2.5 4.5-1L29 17ZM49 27 48.5 10c-.4-3-3-2.5-4.5-1L35 17Z" fill={accent} />}
      <ellipse cx="32" cy="33" rx="19" ry="18" fill={fur} />
      {ears === 'down' && <path d="M16 19c-8 2-10 16-5 23 3 4 8 1 8-5ZM48 19c8 2 10 16 5 23-3 4-8 1-8-5Z" fill={accent} />}
      {ears === 'curly' && (
        <g fill={accent}>
          <circle cx="24" cy="16" r="7" /><circle cx="32" cy="13" r="8" /><circle cx="40" cy="16" r="7" />
          <circle cx="13" cy="28" r="6.5" /><circle cx="12" cy="37" r="6.5" /><circle cx="51" cy="28" r="6.5" /><circle cx="52" cy="37" r="6.5" />
        </g>
      )}
      <ellipse cx="32" cy="40" rx="10" ry="8" fill="#fff" opacity=".8" />
      <circle cx="24.5" cy="31" r="2.5" className="fill-plum" />
      <circle cx="39.5" cy="31" r="2.5" className="fill-plum" />
      <ellipse cx="32" cy="37" rx="3.6" ry="2.6" className="fill-plum" />
      <path d="M32 39.5v2m0 0c-1 2.5-4.5 2.5-5.5.5m5.5-.5c1 2.5 4.5 2.5 5.5.5" className="stroke-plum" strokeWidth="1.4" fill="none" strokeLinecap="round" />
    </svg>
  )
}

/** 사진이 있으면 사진, 없거나 열 수 없으면 품종 얼굴. 이름은 옆에 글자로 적는다. */
export default function PetAvatar({ pet, className = 'size-8 rounded-full' }: { pet: PetFace; className?: string }) {
  const [broken, setBroken] = useState<string>()
  const url = pet.photoUrl
  if (!url || broken === url) return <BreedFace breed={pet.breed} className={`shrink-0 ${className}`} />
  return <img src={url} alt="" onError={() => setBroken(url)} className={`shrink-0 bg-coral-soft object-cover ${className}`} />
}
