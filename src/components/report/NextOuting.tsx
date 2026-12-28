import type { Recommendation } from '../../types/report'
import Character from '../common/Character'
import Steps from './Steps'

type Item = Pick<Recommendation, 'type' | 'plannedMinutes' | 'text'> & { steps?: string[] }

/** 결과를 읽고 난 뒤 할 일. 결과 상자와 헷갈리지 않게 메모지처럼 보여 준다. cat은 고양이의 기록 */
export default function NextOuting({ items, storageKey, cat = false }: { items: Item[]; storageKey: string; cat?: boolean }) {
  return (
    <section className="memo space-y-5 p-5.5 lg:px-10 lg:py-8">
      {items.map((r) => (
        <div key={r.type} className="space-y-4">
          <div className="flex items-end justify-between gap-4">
            <div className="min-w-0 space-y-2">
              <h2 className="heading">다음 외출 제안</h2>
              {r.plannedMinutes !== undefined && (
                <p className="font-display text-4xl"><span className="sr-only">제안하는 외출 시간 </span>{r.plannedMinutes}<span className="text-xl">분</span></p>
              )}
              <p className="font-semibold">{r.text}</p>
            </div>
            <Character name={cat ? 'napCat' : 'nap'} className="w-28 shrink-0 sm:w-40" />
          </div>
          {!!r.steps?.length && <Steps steps={r.steps} storageKey={`dyg.steps.${storageKey}`} />}
        </div>
      ))}
    </section>
  )
}
