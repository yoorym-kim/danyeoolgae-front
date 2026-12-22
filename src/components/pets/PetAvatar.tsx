import { useState } from 'react'
import type { PetFace } from '../../types/pet'
import { breedLook } from '../../utils/pet'
import { FACES } from '../common/petPixels'
import Pixels from '../common/Pixels'

/** 사진이 없을 때 품종에 맞춰 그리는 점 얼굴 */
function BreedFace({ breed, className }: { breed: string | null | undefined; className: string }) {
  const { ears, fur, accent } = breedLook(breed)
  return (
    <svg aria-hidden="true" viewBox="0 0 16 16" className={`bg-butter-soft ${className}`}>
      <Pixels rows={FACES[ears]} colors={{ k: 'var(--color-ink)', f: fur, a: accent, w: '#fffdf8', p: 'var(--color-peach)', r: '#f58a96', b: 'var(--color-grape)' }} />
    </svg>
  )
}

/** 사진이 있으면 사진, 없거나 열 수 없으면 품종 얼굴. 이름은 옆에 글자로 적는다. */
export default function PetAvatar({ pet, className = 'size-8 pixel-clip-sm' }: { pet: PetFace; className?: string }) {
  const [broken, setBroken] = useState<string>()
  const url = pet.photoUrl
  if (!url || broken === url) return <BreedFace breed={pet.breed} className={`shrink-0 ${className}`} />
  return <img src={url} alt="" onError={() => setBroken(url)} className={`shrink-0 bg-butter-soft object-cover ${className}`} />
}
