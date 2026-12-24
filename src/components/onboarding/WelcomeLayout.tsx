import type { ReactNode, Ref } from 'react'
import Character from '../common/Character'
import Logo from '../common/Logo'

interface Props {
  /** 1부터. 없으면 진행 막대를 그리지 않는다 */
  step?: number
  title: string
  titleRef?: Ref<HTMLHeadingElement>
  /** 제목 아래 한 줄 */
  lead?: ReactNode
  /** 입력할 것이 적은 화면은 상자 없이 그린다 */
  plain?: boolean
  children: ReactNode
}

/** 처음 입력 화면의 틀. 좁으면 위아래, 1024px부터 양옆으로 두고, 상자는 내용만큼 늘어나고 스크롤은 화면이 맡는다. */
export default function WelcomeLayout({ step, title, titleRef, lead, plain = false, children }: Props) {
  return (
    <main className="flex min-h-dvh flex-col p-6 lg:grid lg:grid-cols-[1fr_28rem] lg:items-center lg:justify-center lg:gap-16 lg:px-16 xl:grid-cols-[32rem_30rem] xl:gap-24">
      <div className="mb-6 shrink-0 space-y-3 lg:mb-0 lg:space-y-5 lg:text-center">
        <div className="hidden flex-col items-center gap-6 lg:flex">
          <Logo className="text-4xl" />
          <Character name="wave" className="w-48" />
        </div>
        {step && (
          <div className="space-y-2">
            <p className="text-sm font-semibold text-muted">{step} / 2</p>
            <div aria-hidden="true" className="grid grid-cols-2 gap-2 lg:mx-auto lg:max-w-60">
              {[1, 2].map((n) => <span key={n} className={`h-2 rounded-full ${n <= step ? 'bg-violet' : 'bg-white'}`} />)}
            </div>
          </div>
        )}
        <h1 ref={titleRef} tabIndex={-1} className="title outline-none">{title}</h1>
        {lead && <div className="text-muted">{lead}</div>}
      </div>
      <div className={`flex flex-col ${plain ? 'grow lg:min-h-96 lg:grow-0' : 'card p-5 lg:p-7'}`}>{children}</div>
    </main>
  )
}
