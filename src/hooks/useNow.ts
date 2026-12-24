import { useEffect, useState } from 'react'

/** 남은 시간을 보여 줄 때 쓰는 지금 시각(ms). 켜져 있는 동안 1초마다 바뀐다. */
export function useNow(active: boolean) {
  const [now, setNow] = useState(() => Date.now())
  useEffect(() => {
    if (!active) return
    const tick = () => setNow(Date.now())
    tick()
    const id = setInterval(tick, 1000)
    return () => clearInterval(id)
  }, [active])
  return now
}
