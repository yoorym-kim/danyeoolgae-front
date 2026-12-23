import { useState } from 'react'
import { generatePath, Link } from 'react-router-dom'
import Icon from '../components/common/Icon'
import Modal from '../components/common/Modal'
import DeletePet from '../components/pets/DeletePet'
import PetCard from '../components/pets/PetCard'
import RegisterPet from '../components/pets/RegisterPet'
import { ROUTES } from '../constants'
import { usePets } from '../hooks/usePets'
import Loading from '../components/common/Loading'

export default function PetsPage() {
  const { data: pets, error } = usePets()
  const [adding, setAdding] = useState(false)
  const [notice, setNotice] = useState('')

  return (
    <main className="mx-auto max-w-md space-y-5 p-5 lg:max-w-[1100px] lg:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3 lg:pr-16">
        <h1 className="title">반려동물 프로필</h1>
        <button type="button" onClick={() => setAdding(true)} className="btn gap-1.5 px-5">
          <Icon name="plus" className="size-5" />
          반려동물 등록
        </button>
      </div>

      {notice && <p role="status" className="text-sm">{notice}</p>}
      {error && <p role="alert" className="text-sm text-danger">{error.message}</p>}
      {!pets && !error && <Loading />}
      {pets?.length === 0 && <p className="text-muted">등록된 아이가 없어요. 반려동물 등록을 눌러 주세요.</p>}
      <ul className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {pets?.map((p) => (
          <li key={p.petId}>
            <PetCard
              pet={p}
              footer={
                <>
                  <Link to={generatePath(ROUTES.pet, { petId: String(p.petId) })} state={{ edit: true }} className="btn-small flex-1 px-2 whitespace-nowrap">
                    <Icon name="edit" className="mr-1.5 size-5" />
                    수정<span className="sr-only">: {p.name}</span>
                  </Link>
                  <DeletePet pet={p} className="btn-small flex-1 px-2 whitespace-nowrap text-danger" onDeleted={() => setNotice(`${p.name} 정보를 삭제했어요. 지난 기록은 외출 기록에 남아 있어요.`)} />
                </>
              }
            />
          </li>
        ))}
      </ul>

      {adding && (
        <Modal title="반려동물 등록" onClose={() => setAdding(false)}>
          <RegisterPet
            onCancel={() => setAdding(false)}
            onDone={(pet, photoSaved) => {
              setAdding(false)
              setNotice(photoSaved ? `${pet.name} 등록을 마쳤어요.` : `${pet.name} 등록은 마쳤지만 사진은 올리지 못했어요. 수정에서 다시 넣어 주세요.`)
            }}
          />
        </Modal>
      )}
    </main>
  )
}
