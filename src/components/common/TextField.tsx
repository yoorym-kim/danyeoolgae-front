import { useState, type InputHTMLAttributes, type ReactNode } from 'react'
import Icon from './Icon'

interface Props extends InputHTMLAttributes<HTMLInputElement> {
  label: ReactNode
  error?: string
  hint?: ReactNode
  /** 칸 오른쪽에 붙이는 단추 */
  action?: ReactNode
}

export default function TextField({ label, error, hint, action, id, type, className = '', ...rest }: Props) {
  const fieldId = id ?? rest.name
  const [shown, setShown] = useState(false)
  const password = type === 'password'
  const input = (
    <input
      id={fieldId}
      type={password && shown ? 'text' : type}
      aria-invalid={!!error}
      className={`field ${password ? 'pr-14' : ''} ${className}`}
      {...rest}
    />
  )
  return (
    <div className="space-y-2.5">
      <label htmlFor={fieldId} className={`block text-sm ${rest.required ? 'font-bold' : 'font-medium'}`}>
        {label}
      </label>
      {password ? (
        <div className="relative">
          {input}
          <button type="button" onClick={() => setShown(!shown)} aria-pressed={shown} aria-label="비밀번호 보기" className="absolute inset-y-0 right-1 flex w-12 items-center justify-center text-muted hover:text-ink">
            <Icon name={shown ? 'eyeOff' : 'eye'} className="size-5.5" />
          </button>
        </div>
      ) : action ? (
        <div className="flex gap-2">
          <div className="min-w-0 flex-1">{input}</div>
          {action}
        </div>
      ) : input}
      {error ? <p className="text-sm text-danger">{error}</p> : hint && <p className="text-xs text-muted">{hint}</p>}
    </div>
  )
}
