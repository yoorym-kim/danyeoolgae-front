import { useEffect, useRef, useState } from 'react'
import { useFindZones } from '../../hooks/useZones'
import type { ZoneInput } from '../../types/zone'

interface Props {
  sceneId: number
  background: string
  /** 구역에 넣고, 넣은 개수를 돌려준다 */
  onFound: (found: ZoneInput[]) => number
}

/** 배경 화면에서 물건을 찾아 구역에 넣는다. 배경이 바뀌면 새로 만들어(key) 늦게 온 답이 섞이지 않게 한다. */
export default function FindZones({ sceneId, background, onFound }: Props) {
  const find = useFindZones(sceneId)
  // 기다리는 동안 그린 구역을 덮어쓰지 않도록 답이 왔을 때의 구역에 넣는다.
  const latest = useRef(onFound)
  useEffect(() => { latest.current = onFound })
  const [added, setAdded] = useState<number>()
  return (
    <div className="space-y-2">
      <button
        type="button"
        disabled={find.isPending}
        onClick={() => {
          setAdded(undefined)
          find.mutate(background.startsWith('data:') ? background : undefined, { onSuccess: (found) => setAdded(latest.current(found)) })
        }}
        className="btn-soft w-full"
      >
        {find.isPending ? '찾는 중…' : '구역 자동으로 찾기'}
      </button>
      <p role="status" className="text-sm text-muted">
        {find.isPending
          ? '분석 중인 영상이 있으면 조금 더 걸려요. 기다리는 동안 직접 그려도 돼요.'
          : added === undefined
            ? '이 화면을 분석 서버로 보내 소파, 침대, 의자, 식탁, 밥그릇을 찾아요. 현관이나 문은 직접 그려 주세요.'
            : added
              ? `${added}곳을 찾아 넣었어요. 위치와 이름을 확인하고, 필요 없는 구역은 지워 주세요.`
              : '새로 넣을 구역을 찾지 못했어요. 직접 그려 주세요.'}
      </p>
      {find.error && <p role="alert" className="text-sm text-danger">{find.error.message}</p>}
    </div>
  )
}
