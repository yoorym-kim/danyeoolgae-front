import { useState } from 'react'
import type { Recommendation } from '../../types/report'
import Character from '../common/Character'

type Item = Pick<Recommendation, 'type' | 'plannedMinutes' | 'text'> & { steps?: string[] }

const load = (key: string): string[] => {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(key) ?? '[]')
    return Array.isArray(saved) ? saved.filter((v) => typeof v === 'string') : []
  } catch {
    return []
  }
}

/** 한 일을 표시해 두는 메모. 표시는 이 기기에만 남는다. */
function Steps({ steps, storageKey }: { steps: string[]; storageKey: string }) {
  const [done, setDone] = useState(() => load(storageKey))
  const toggle = (step: string) => {
    const next = done.includes(step) ? done.filter((s) => s !== step) : [...done, step]
    setDone(next)
    try {
      localStorage.setItem(storageKey, JSON.stringify(next))
    } catch {
      // 저장할 수 없으면 이 화면에서만 표시한다.
    }
  }
  return (
    <ul className="divide-y divide-dashed divide-[#d9c98f]">
      {steps.map((step) => (
        <li key={step}>
          <label className="flex min-h-12 cursor-pointer items-center gap-3 py-2.5">
            <input type="checkbox" checked={done.includes(step)} onChange={() => toggle(step)} />
            <span className={done.includes(step) ? 'text-muted line-through' : ''}>{step}</span>
          </label>
        </li>
      ))}
    </ul>
  )
}

/** 결과를 읽고 난 뒤 할 일. 결과 상자와 헷갈리지 않게 메모지처럼 보여 준다. */
export default function NextOuting({ items, storageKey }: { items: Item[]; storageKey: string }) {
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
            <Character name="nap" className="w-28 shrink-0 sm:w-40" />
          </div>
          {!!r.steps?.length && <Steps steps={r.steps} storageKey={`dyg.steps.${storageKey}`} />}
        </div>
      ))}
    </section>
  )
}
