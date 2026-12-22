import type { InputHTMLAttributes } from 'react'

interface Props extends InputHTMLAttributes<HTMLInputElement> {
  label: string
  error?: string
  hint?: string
}

export default function TextField({ label, error, hint, id, ...rest }: Props) {
  const fieldId = id ?? rest.name
  return (
    <div className="space-y-1">
      <label htmlFor={fieldId} className="block text-sm font-medium text-gray-700">
        {label}
      </label>
      <input
        id={fieldId}
        aria-invalid={!!error}
        className="w-full rounded-lg border border-gray-300 px-3 py-2 outline-none focus:border-amber-500 aria-[invalid=true]:border-red-500"
        {...rest}
      />
      {error ? <p className="text-sm text-red-600">{error}</p> : hint && <p className="text-xs text-gray-500">{hint}</p>}
    </div>
  )
}
