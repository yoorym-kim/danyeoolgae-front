import type { InputHTMLAttributes } from 'react'

interface Props extends InputHTMLAttributes<HTMLInputElement> {
  label: string
  error?: string
  hint?: string
}

export default function TextField({ label, error, hint, id, ...rest }: Props) {
  const fieldId = id ?? rest.name
  return (
    <div className="space-y-1.5">
      <label htmlFor={fieldId} className="block text-sm font-medium text-plum">
        {label}
      </label>
      <input
        id={fieldId}
        aria-invalid={!!error}
        className="field"
        {...rest}
      />
      {error ? <p className="text-sm text-danger">{error}</p> : hint && <p className="text-xs text-mauve">{hint}</p>}
    </div>
  )
}
