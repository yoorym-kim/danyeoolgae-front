import type { InputHTMLAttributes, ReactNode } from 'react'

interface Props extends InputHTMLAttributes<HTMLInputElement> {
  label: ReactNode
  error?: string
  hint?: string
}

export default function TextField({ label, error, hint, id, ...rest }: Props) {
  const fieldId = id ?? rest.name
  return (
    <div className="space-y-2.5">
      <label htmlFor={fieldId} className={`block text-sm ${rest.required ? 'font-bold' : 'font-medium'}`}>
        {label}
      </label>
      <input
        id={fieldId}
        aria-invalid={!!error}
        className="field"
        {...rest}
      />
      {error ? <p className="text-sm text-danger">{error}</p> : hint && <p className="text-xs text-muted">{hint}</p>}
    </div>
  )
}
