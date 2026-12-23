import type { ReactNode } from 'react'

/** 제목과 짧은 도움말을 맨 위에 둔 상자. */
export default function Section({ title, hint, className = '', children }: { title: string; hint?: ReactNode; className?: string; children: ReactNode }) {
  return (
    <section className={`card flex flex-col gap-4 p-5.5 ${className}`}>
      <div className="flex flex-wrap items-baseline justify-between gap-x-3">
        <h2 className="heading">{title}</h2>
        {hint && <p className="text-[0.8125rem] font-semibold text-muted">{hint}</p>}
      </div>
      {children}
    </section>
  )
}
