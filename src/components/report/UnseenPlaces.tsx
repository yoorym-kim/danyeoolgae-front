import type { UnseenSpan } from '../../types/report'
import { duration } from '../../utils/report'
import { unseenPlaces } from '../../utils/timeline'

/** 보이다가 사라진 시간을 마지막으로 보인 곳으로 추정해 보여 준다. 확인한 시간과 섞이지 않게 따로 둔다. */
export default function UnseenPlaces({ spans }: { spans: UnseenSpan[] }) {
  return (
    <div className="space-y-2 border-t border-line pt-3 text-sm">
      <p className="flex items-center gap-2 font-semibold"><span aria-hidden="true" className="hatch size-3.5 shrink-0 rounded" />화면에서 사라진 동안 있었을 곳 <span className="tag bg-lilac">추정</span></p>
      <ul className="space-y-1">
        {unseenPlaces(spans).map(({ zone, seconds }) => (
          <li key={zone ?? ''} className="flex justify-between gap-2">
            <span className="min-w-0">{zone ?? '지정한 구역 밖'}</span>
            <span className="shrink-0 text-muted">약 {duration(seconds)}</span>
          </li>
        ))}
      </ul>
      <p className="text-xs text-muted">마지막으로 보인 곳에 그대로 있었다고 본 값이에요. 안 보이는 사이 자리를 옮겼을 수 있어서 불안지수와 위의 머문 시간에는 넣지 않았어요.</p>
    </div>
  )
}
