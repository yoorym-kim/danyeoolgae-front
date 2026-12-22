import type { ReactNode } from 'react'

/** 로그인 전 화면의 틀. 소개와 폼을 좁으면 위아래로, 1024px부터 양옆으로 둔다. */
export default function AuthLayout({ intro, children }: { intro: ReactNode; children: ReactNode }) {
  return (
    <main className="on-lavender flex min-h-dvh items-center justify-center px-6 py-10">
      <div className="grid w-full max-w-sm gap-8 lg:max-w-5xl lg:grid-cols-[1fr_24rem] lg:items-center lg:gap-20">
        <div className="text-center">{intro}</div>
        <div className="card space-y-6 p-6">{children}</div>
      </div>
    </main>
  )
}
