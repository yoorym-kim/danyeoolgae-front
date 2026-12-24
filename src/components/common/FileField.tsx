import { useId } from 'react'
import Icon from './Icon'

interface Props {
  label: string
  accept: string
  /** 고른 파일 이름. 있으면 단추가 '파일 변경'으로 바뀐다 */
  fileName?: string
  hint?: string
  error?: string
  onPick: (file: File) => void
}

/** 브라우저 기본 파일 칸은 단추 글자를 바꿀 수 없어 직접 그린다. */
export default function FileField({ label, accept, fileName, hint, error, onPick }: Props) {
  const id = useId()
  return (
    <div className="space-y-2.5">
      <p id={id} className="text-sm font-medium">{label}</p>
      <label className="field flex cursor-pointer items-center gap-3 has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-ink">
        <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-lilac px-4 py-1.5 text-sm font-semibold">
          <Icon name={fileName ? 'edit' : 'upload'} className="size-4" />
          {fileName ? '파일 변경' : '파일 선택'}
        </span>
        <span className={`min-w-0 truncate text-sm ${fileName ? '' : 'text-muted'}`}>{fileName ?? '선택한 파일이 없어요'}</span>
        <input
          type="file"
          accept={accept}
          aria-describedby={id}
          className="sr-only"
          onChange={(e) => {
            const file = e.target.files?.[0]
            if (file) onPick(file)
            e.target.value = '' // 같은 파일을 다시 골라도 알 수 있게 한다
          }}
        />
      </label>
      {error ? <p className="text-sm text-danger">{error}</p> : hint && <p className="text-xs text-muted">{hint}</p>}
    </div>
  )
}
