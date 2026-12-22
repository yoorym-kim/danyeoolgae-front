import { generatePath, Link } from 'react-router-dom'
import Icon from '../components/common/Icon'
import PetForm from '../components/pets/PetForm'
import { ROUTES } from '../constants'
import { useCreatePet, usePets } from '../hooks/usePets'

const empty = { name: '', breed: '', birthDate: '', weightKg: '', neutered: false }

export default function PetsPage() {
  const { data: pets, isLoading } = usePets()
  const { mutate, isPending, error } = useCreatePet()

  return (
    <main className="mx-auto max-w-md space-y-4 p-6 lg:max-w-lg">
      <h1 className="title">우리 아이</h1>

      <section>
        {isLoading ? (
          <p className="text-mauve">불러오는 중…</p>
        ) : pets && pets.length > 0 ? (
          <ul className="space-y-2">
            {pets.map((p) => (
              <li key={p.petId}>
                <Link to={generatePath(ROUTES.pet, { petId: String(p.petId) })} className="card card-link flex items-center justify-between gap-3 px-5 py-4">
                  <span className="flex items-center gap-3 font-medium"><span className="flex size-10 items-center justify-center rounded-full bg-plum-soft"><Icon name="pet" /></span>{p.name}</span>
                  <Icon name="next" className="size-5 text-mauve" />
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-mauve">아직 등록된 아이가 없어요. 아래에서 등록해 주세요.</p>
        )}
      </section>

      <div className="pt-2">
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
