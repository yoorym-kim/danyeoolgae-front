import { useState } from 'react'
import { useAuthOptions } from '../../hooks/useAuthOptions'
import { startKakaoLogin } from '../../utils/kakao'
import TermsModal from './TermsModal'

/** 카카오 디자인 가이드의 색, 말풍선, 문구를 따른다. 서버에서 꺼져 있으면 보이지 않는다. */
export default function KakaoButton() {
  const kakao = useAuthOptions().data?.kakao
  const [terms, setTerms] = useState(false)
  if (!kakao) return null
  return (
    <div className="space-y-6">
      <p className="flex items-center gap-3 text-sm text-muted before:h-px before:flex-1 before:bg-line after:h-px after:flex-1 after:bg-line">또는</p>
      <button type="button" onClick={() => startKakaoLogin(kakao.clientId, kakao.redirectUri)} className="btn-line w-full gap-2 bg-[#fee500] inset-ring-0 enabled:hover:bg-[#fee500]">
        <svg viewBox="0 0 24 24" aria-hidden className="size-5 fill-black">
          <path d="M12 3C6.5 3 2 6.5 2 10.8c0 2.8 1.9 5.2 4.7 6.6l-1 3.6c-.1.4.3.7.7.5l4.2-2.8c.5 0 .9.1 1.4.1 5.5 0 10-3.5 10-7.9S17.5 3 12 3Z" />
        </svg>
        카카오 로그인
      </button>
      <p className="text-center text-xs text-muted">
        처음 로그인하면 <button type="button" onClick={() => setTerms(true)} className="link">이용약관</button>에 동의하고 가입해요.
      </p>
      {terms && <TermsModal onClose={() => setTerms(false)} />}
    </div>
  )
}
