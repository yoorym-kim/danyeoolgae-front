import { useState } from 'react'

/** 발급 직후 한 번만 볼 수 있는 주소 */
export default function IssuedUrl({ url, label }: { url: string; label: string }) {
  const [copied, setCopied] = useState<boolean>()
  const copy = () => {
    // 권한이 없거나 http 환경이면 클립보드를 쓸 수 없다.
    Promise.resolve()
      .then(() => navigator.clipboard.writeText(url))
      .then(() => setCopied(true), () => setCopied(false))
  }
  return (
    <div className="inset space-y-2 p-5">
      <p className="text-sm font-semibold">이 주소는 지금만 볼 수 있어요. 화면을 벗어나기 전에 복사해 주세요.</p>
      <input aria-label={label} readOnly value={url} onFocus={(e) => e.target.select()} className="w-full field text-sm" />
      <button type="button" onClick={copy} className="btn-small">주소 복사</button>
      {copied !== undefined && (
        <p role="status" className="text-sm">{copied ? '복사했어요.' : '복사하지 못했어요. 주소를 눌러 직접 복사해 주세요.'}</p>
      )}
    </div>
  )
}
