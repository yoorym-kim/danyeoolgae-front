import type { ReactNode } from 'react'
import Icon, { type IconName } from './Icon'

/** 제목을 흰 상자 바로 위에 두는 묶음. 묶음끼리는 제목과 상자 사이보다 넓게 띄운다. */
export default function Section({ title, icon, hint, className = '', plain = false, children }: { title: string; icon: IconName; hint?: ReactNode; className?: string; plain?: boolean; children: ReactNode }) {
  return (
    <section className={`flex flex-col gap-4 ${className}`}>
      <div>
        <h2 className="section-title"><span className="flex size-9 shrink-0 items-center justify-center pixel-clip bg-grape text-white"><Icon name={icon} className="size-6" /></span>{title}</h2>
        {hint && <p className="mt-1.5 text-sm text-muted">{hint}</p>}
      </div>
      {plain ? children : <div className="card grow space-y-4 p-5">{children}</div>}
    </section>
  )
}
