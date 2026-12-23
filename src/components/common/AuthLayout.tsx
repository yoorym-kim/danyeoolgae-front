import type { ReactNode } from 'react'
import Character from './Character'
import HowItWorks from './HowItWorks'
import Logo from './Logo'

/** 로그인 전 화면의 틀. 좁으면 캐릭터 아래에 폼 상자를 붙이고, 1024px부터 양옆으로 둔다. */
export default function AuthLayout({ title, children }: { title: string; children: ReactNode }) {
  return (
    <main className="flex min-h-dvh flex-col lg:mx-auto lg:grid lg:max-w-5xl lg:grid-cols-[1fr_26rem] lg:items-center lg:gap-16 lg:px-10 lg:py-10">
      <div className="flex grow flex-col items-center justify-between gap-6 px-6 pt-9 lg:justify-center lg:gap-8 lg:p-0">
        <Logo className="text-4xl lg:text-5xl" />
        <div aria-hidden="true" className="flex items-end justify-center gap-4">
          <Character name="wave" className="w-36 lg:w-52" />
          <Character name="cat" className="w-24 lg:w-36" />
        </div>
        <div className="hidden lg:block"><HowItWorks /></div>
      </div>
      <div className="card mx-auto w-full max-w-lg space-y-6 rounded-b-none px-6 pt-8 pb-10 lg:rounded-b-[1.75rem] lg:p-8">
        <h1 className="font-display text-2xl tracking-tight">{title}</h1>
        {children}
      </div>
    </main>
  )
}
