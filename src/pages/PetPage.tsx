import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import PetForm from '../components/pets/PetForm'
import { ROUTES } from '../constants'
import { usePet, useUpdatePet } from '../hooks/usePets'
import { petRows, toPetForm } from '../utils/pet'

function Pet({ petId }: { petId: number }) {
  const { data, error } = usePet(petId)
  const update = useUpdatePet(petId)
  const [editing, setEditing] = useState(false)
  if (error) return <p role="alert" className="text-sm text-red-600">{error.message}</p>
  if (!data) return <p className="text-gray-500">불러오는 중…</p>
  const close = () => {
    update.reset()
    setEditing(false)
  }
  if (editing) {
    return (
      <PetForm
        title={`${data.name} 정보 수정`}
        initial={toPetForm(data)}
        submitLabel="저장하기"
        pendingLabel="저장 중…"
        isPending={update.isPending}
        error={update.error?.message}
        onSubmit={(values) => update.mutate(values, { onSuccess: close })}
        onCancel={close}
      />
    )
  }
  return (
    <>
      <h1 className="text-2xl font-bold">{data.name}</h1>
      <dl className="divide-y divide-gray-100 rounded-lg border border-gray-200 px-4">
        {petRows(data).map((row) => (
          <div key={row.label} className="flex justify-between gap-4 py-3">
            <dt className="text-gray-600">{row.label}</dt>
            <dd className="break-all text-right font-medium">{row.value}</dd>
          </div>
        ))}
      </dl>
      <button type="button" onClick={() => setEditing(true)} className="w-full rounded-lg border border-amber-500 py-2 font-semibold text-amber-700">
        수정
      </button>
    </>
  )
}

export default function PetPage() {
  const petId = Number(useParams().petId)
  return (
    <main className="mx-auto max-w-md space-y-4 p-6 lg:max-w-lg">
      <Link to={ROUTES.pets} className="text-sm text-gray-500">← 우리 아이</Link>
      {Number.isInteger(petId) && petId > 0 ? (
        <Pet key={petId} petId={petId} />
      ) : (
        <p role="alert" className="text-sm text-red-600">아이를 찾을 수 없어요.</p>
      )}
    </main>
  )
}
