import cat from '../../assets/characters/cat.webp'
import letter from '../../assets/characters/letter.webp'
import nap from '../../assets/characters/nap.webp'
import napCat from '../../assets/characters/nap-cat.webp'
import napCatStill from '../../assets/characters/nap-cat-still.webp'
import napStill from '../../assets/characters/nap-still.webp'
import pace from '../../assets/characters/pace.webp'
import paceStill from '../../assets/characters/pace-still.webp'
import wait from '../../assets/characters/wait.webp'
import wave from '../../assets/characters/wave.webp'
import waveStill from '../../assets/characters/wave-still.webp'

// 크기는 그림이 오기 전에 자리를 잡아 두는 데 쓴다.
const CHARACTERS = {
  /** 앉아서 손을 흔드는 강아지 */
  wave: { src: wave, still: waveStill, width: 399, height: 604 },
  /** 서성이는 강아지 */
  pace: { src: pace, still: paceStill, width: 292, height: 360 },
  /** 방석에서 자는 강아지 */
  nap: { src: nap, still: napStill, width: 366, height: 251 },
  /** 방석에서 자는 고양이 */
  napCat: { src: napCat, still: napCatStill, width: 366, height: 266 },
  /** 앉아서 기다리는 강아지 */
  wait: { src: wait, still: wait, width: 328, height: 604 },
  /** 편지를 든 초코색 아기 푸들 */
  letter: { src: letter, still: letter, width: 270, height: 480 },
  /** 앉아 있는 고양이. 장식으로만 쓴다 */
  cat: { src: cat, still: cat, width: 309, height: 593 },
}

/** 3D 캐릭터. 장식이라 화면 낭독기에는 읽히지 않고, 움직임 줄이기를 켜면 멈춘 그림을 보여 준다. */
export default function Character({ name, className }: { name: keyof typeof CHARACTERS; className: string }) {
  const { src, still, width, height } = CHARACTERS[name]
  return (
    <picture className="contents">
      <source className="hidden" media="(prefers-reduced-motion: reduce)" srcSet={still} />
      <img src={src} alt="" width={width} height={height} draggable={false} className={`h-auto shrink-0 select-none ${className}`} />
    </picture>
  )
}
