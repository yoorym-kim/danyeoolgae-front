import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import Section from '../common/Section'

/** 기간 리포트의 대표 장면 묶음. 보호자의 화면과 링크로 연 화면이 같은 모양을 쓴다. */
export default function ClipGrid({ hint, more, children }: { hint: string; more?: string; children: ReactNode }) {
  return (
    <Section title="대표 장면">
      <p className="text-xs text-muted">{hint}</p>
      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 print:grid-cols-3">{children}</ul>
      {more && <Link to={more} className="btn-small self-center print:hidden">주요 장면 더보기</Link>}
    </Section>
  )
}
