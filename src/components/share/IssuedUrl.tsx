import { useState } from 'react'

/** 발급 직후 한 번만 볼 수 있는 주소 */
export default function IssuedUrl({ url, label, message }: { url: string; label: string; message: string }) {
  const [copied, setCopied] = useState<boolean>()
  const copy = () => {
    // 권한이 없거나 http 환경이면 클립보드를 쓸 수 없다.
    Promise.resolve()
      .then(() => navigator.clipboard.writeText(url))
      .then(() => setCopied(true), () => setCopied(false))
  }
  // 휴대폰에서는 카카오톡, 문자처럼 설치된 앱을 고르는 창이 열린다. 취소해도 오류로 끝나므로 넘긴다.
  const send = () => void navigator.share({ title: '다녀올개!', text: message, url }).catch(() => undefined)
  return (
    <div className="inset space-y-2 p-5">
      <p className="text-sm font-semibold">이 주소는 지금만 볼 수 있어요. 화면을 벗어나기 전에 복사해 주세요.</p>
      <input aria-label={label} readOnly value={url} onFocus={(e) => e.target.select()} className="w-full field text-sm" />
      <div className="flex flex-wrap gap-3">
        <button type="button" onClick={copy} className="btn-small">주소 복사</button>
        {'share' in navigator && <button type="button" onClick={send} className="btn-small">카카오톡 등으로 보내기</button>}
      </div>
      {copied !== undefined && (
        <p role="status" className="text-sm">{copied ? '복사했어요.' : '복사하지 못했어요. 주소를 눌러 직접 복사해 주세요.'}</p>
      )}
    </div>
  )
}
