import { Link, useParams } from 'react-router-dom'
import { ROUTES } from '../constants'
import { usePet } from '../hooks/usePets'
import { petRows } from '../utils/pet'

function Pet({ petId }: { petId: number }) {
  const { data, error } = usePet(petId)
  if (error) return <p role="alert" className="text-sm text-red-600">{error.message}</p>
  if (!data) return <p className="text-gray-500">불러오는 중…</p>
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
