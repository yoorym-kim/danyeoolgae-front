import { useState } from 'react'

const load = (key: string): string[] => {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(key) ?? '[]')
    return Array.isArray(saved) ? saved.filter((v) => typeof v === 'string') : []
  } catch {
    return []
  }
}

/** 한 일을 표시해 두는 메모. 표시는 이 기기에만 남고, 같은 외출의 제안이면 어느 화면에서나 이어진다. */
export default function Steps({ steps, storageKey }: { steps: string[]; storageKey: string }) {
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
    <ul className="divide-y divide-note-line/60 border-b border-note-line/60">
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
