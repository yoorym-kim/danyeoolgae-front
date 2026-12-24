import { useState } from 'react'
import beagle from '../../assets/characters/face-beagle.webp'
import cat from '../../assets/characters/face-cat.webp'
import golden from '../../assets/characters/face-golden.webp'
import husky from '../../assets/characters/face-husky.webp'
import maltese from '../../assets/characters/face-maltese.webp'
import mix from '../../assets/characters/face-mix.webp'
import pom from '../../assets/characters/face-pom.webp'
import poodle from '../../assets/characters/face-poodle.webp'
import shiba from '../../assets/characters/face-shiba.webp'
import yorkie from '../../assets/characters/face-yorkie.webp'
import type { PetFace } from '../../types/pet'
import { petLook } from '../../utils/pet'

const FACES = { beagle, cat, golden, husky, maltese, mix, pom, poodle, shiba, yorkie }

/** 사진이 있으면 사진, 없거나 열 수 없으면 종과 견종에 맞춘 캐릭터 얼굴. 이름은 아래에 글자로 적는다. 카드의 위쪽 여백은 캐릭터 귀를 위한 것이라 사진에는 주지 않는다. */
export default function PetAvatar({ pet, className = 'size-8 rounded-full' }: { pet: PetFace; className?: string }) {
  const [broken, setBroken] = useState<string>()
  const url = pet.photoUrl
  if (!url || broken === url) return <img src={FACES[petLook(pet)]} alt="" className={`shrink-0 bg-sky object-contain object-bottom ${className}`} />
  return <img src={url} alt="" onError={() => setBroken(url)} className={`shrink-0 bg-sky object-cover ${className} pt-0!`} />
}
