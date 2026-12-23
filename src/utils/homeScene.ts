export const TICK_MS = 125

const BYE = 3 // 문이 열려 있는 시간(초)
const PLAY_FROM = 7
const PLAY = 9
const LOOP = 18

/** 인사를 건너뛰고 노는 장면부터 보여 줄 때의 시각 */
export const START_AFTER_BYE = PLAY_FROM
/** 움직임을 줄였을 때 보여 줄 한 장면: 문이 닫히고 둘이 앉아 있다 */
export const STILL_FRAME = PLAY_FROM - 0.1

interface Animal<P> {
  pose: P
  frame: 0 | 1
  x: number
  y: number
  flip?: boolean
}

const flick = (t: number, perSecond: number) => (Math.floor(t * perSecond) % 2) as 0 | 1

/** 시작한 지 t초 뒤의 장면 */
export function sceneAt(t: number) {
  const base = {
    doorOpen: t < BYE,
    // 손을 흔들다가 마지막에 문밖으로 나간다.
    owner: t < 2.4 ? { x: 14, frame: flick(t, 4) } : null,
    says: { dog: t > 3.4 && t < 6.6, cat: t > 3.8 && t < 6.8 },
    dog: { pose: 'sit', frame: flick(t, 6), x: 64, y: 64 } as Animal<'sit' | 'run' | 'nap'>,
    cat: { pose: 'sit', frame: flick(t, 1.5), x: 112, y: 58 } as Animal<'sit' | 'nap'>,
    ball: null as { x: number; y: number } | null,
    /** 잠든 표시 글자 수. 0이면 깨어 있다 */
    sleeping: 0,
  }
  if (t < PLAY_FROM) return base

  const loop = (t - PLAY_FROM) % LOOP
  if (loop < PLAY) {
    const lap = loop % 4.5
    const left = lap < 2.25 // 공을 쫓아 왼쪽으로 갔다가 돌아온다
    const x = Math.round(108 - (left ? lap / 2.25 : 2 - lap / 2.25) * 62)
    return {
      ...base,
      dog: { pose: 'run' as const, frame: flick(t, 7), x, y: 64, flip: !left },
      cat: { ...base.cat, x: 124, y: 56 },
      ball: { x: left ? x - 9 : x + 50, y: Math.round(103 - Math.abs(Math.sin(loop * 5)) * 7) },
    }
  }
  const breath = flick(t, 0.9)
  return {
    ...base,
    dog: { pose: 'nap' as const, frame: (1 - breath) as 0 | 1, x: 58, y: 66 },
    cat: { pose: 'nap' as const, frame: breath, x: 114, y: 60 },
    ball: { x: 50, y: 103 },
    sleeping: (Math.floor(t * 1.2) % 3) + 1,
  }
}
