import { generatePath, Link } from 'react-router-dom'
import PetForm from '../components/pets/PetForm'
import { ROUTES } from '../constants'
import { useCreatePet, usePets } from '../hooks/usePets'

const empty = { name: '', breed: '', birthDate: '', weightKg: '', neutered: false }

export default function PetsPage() {
  const { data: pets, isLoading } = usePets()
  const { mutate, isPending, error } = useCreatePet()

  return (
    <main className="mx-auto max-w-md lg:max-w-lg p-6">
      <h1 className="mt-2 text-2xl font-bold">우리 아이</h1>

      <section className="mt-4">
        {isLoading ? (
          <p className="text-gray-500">불러오는 중…</p>
        ) : pets && pets.length > 0 ? (
          <ul className="space-y-2">
            {pets.map((p) => (
              <li key={p.petId}>
                <Link to={generatePath(ROUTES.pet, { petId: String(p.petId) })} className="flex justify-between gap-2 rounded-lg border border-gray-200 px-4 py-3">
                  <span>🐶 {p.name}</span>
                  <span aria-hidden="true" className="text-gray-400">›</span>
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-gray-500">아직 등록된 아이가 없어요. 아래에서 등록해 주세요.</p>
        )}
      </section>

      <div className="mt-8">
        <PetForm
          title="반려견 등록"
          note="현재는 강아지만 등록할 수 있어요."
          initial={empty}
          submitLabel="등록하기"
          pendingLabel="등록 중…"
          isPending={isPending}
          error={error?.message}
          onSubmit={({ name, breed, birthDate, weightKg, neutered }, reset) =>
            mutate(
              // 등록 API는 비운 값을 보내지 않는다.
              { name, species: 'DOG', breed: breed ?? undefined, birthDate: birthDate ?? undefined, weightKg: weightKg ?? undefined, neutered: neutered ?? false },
              { onSuccess: reset },
            )
          }
        />
      </div>
    </main>
  )
}
