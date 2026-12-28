import { useState } from 'react'
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom'
import DeletePet from '../components/pets/DeletePet'
import PetAvatar from '../components/pets/PetAvatar'
import OutingPlan from '../components/pets/OutingPlan'
import PetInsight from '../components/pets/PetInsight'
import PetForm from '../components/pets/PetForm'
import { ROUTES } from '../constants'
import { usePet, useUpdatePet } from '../hooks/usePets'
import { petIntro, petRows, toPetForm } from '../utils/pet'
import Icon from '../components/common/Icon'
import Loading from '../components/common/Loading'

function Pet({ petId }: { petId: number }) {
  const navigate = useNavigate()
  const { state } = useLocation() as { state: { edit?: boolean } | null }
  const { data, error } = usePet(petId)
  const update = useUpdatePet(petId)
  const [editing, setEditing] = useState(!!state?.edit)
  const [photoFailed, setPhotoFailed] = useState(false)
  if (error) return <p role="alert" className="text-sm text-danger">{error.message}</p>
  if (!data) return <Loading />
  const close = () => {
    update.reset()
    setEditing(false)
  }
  if (editing) {
    return (
      <section className="card space-y-4 p-5">
        <h1 className="heading">{data.name} 프로필 수정</h1>
        <PetForm
          initial={toPetForm(data)}
          photoUrl={data.photoUrl}
          registered
          submitLabel="저장하기"
          pendingLabel="저장 중…"
          isPending={update.isPending}
          error={update.error?.message}
          onSubmit={(values, photo) => update.mutate({ values, photo }, { onSuccess: ({ photoSaved }) => { setPhotoFailed(!photoSaved); close() } })}
          onCancel={close}
        />
      </section>
    )
  }
  return (
    <>
      <section className="card overflow-hidden">
        <PetAvatar pet={data} className="aspect-square w-full" />
        <div className="p-5">
          <h1 className="font-display text-3xl break-all">{data.name}</h1>
          <p className="text-muted">{petIntro(data)}</p>
          <dl className="mt-3 divide-y divide-line border-t border-line">
            {petRows(data).map((row) => (
              <div key={row.label} className="flex justify-between gap-4 py-3">
                <dt className="text-muted">{row.label}</dt>
                <dd className="break-all text-right font-medium">{row.value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>
      <section className="card p-5"><PetInsight petId={petId} /></section>
      <OutingPlan petId={petId} cat={data.species === 'CAT'} />
      {photoFailed && <p role="alert" className="text-sm text-danger">정보는 저장했지만 사진은 바꾸지 못했어요. 다시 시도해 주세요.</p>}
      <div className="flex gap-5">
        <button type="button" onClick={() => setEditing(true)} className="btn-soft flex-1">프로필 수정</button>
        <DeletePet pet={data} className="btn-line flex-1 text-danger" onDeleted={() => navigate(ROUTES.pets, { replace: true })} />
      </div>
    </>
  )
}

export default function PetPage() {
  const petId = Number(useParams().petId)
  return (
    <main className="mx-auto max-w-md space-y-5 p-5 lg:max-w-lg lg:p-6">
      <Link to={ROUTES.pets} className="back"><Icon name="left" className="size-5" />반려동물 프로필</Link>
      {Number.isInteger(petId) && petId > 0 ? (
        <Pet key={petId} petId={petId} />
      ) : (
        <p role="alert" className="text-sm text-danger">아이를 찾을 수 없어요.</p>
      )}
    </main>
  )
}
