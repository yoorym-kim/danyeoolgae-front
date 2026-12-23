import { useCreatePet } from '../../hooks/usePets'
import type { PetProfile } from '../../types/pet'
import PetForm from './PetForm'

const empty = { name: '', breed: '', birthDate: '', weightKg: '', neutered: false }

interface Props {
  onDone: (pet: PetProfile, photoSaved: boolean) => void
  onCancel?: () => void
}

/** 반려동물 등록 폼. 등록 창과 처음 입력 화면에서 함께 쓴다. */
export default function RegisterPet({ onDone, onCancel }: Props) {
  const { mutate, isPending, error } = useCreatePet()
  return (
    <PetForm
      note="현재는 강아지만 등록할 수 있어요."
      initial={empty}
      submitLabel="등록하기"
      pendingLabel="등록 중…"
      isPending={isPending}
      error={error?.message}
      onCancel={onCancel}
      onSubmit={({ name, breed, birthDate, weightKg, neutered }, photo) =>
        mutate(
          // 등록 API는 비운 값을 보내지 않는다.
          { values: { name, species: 'DOG', breed: breed ?? undefined, birthDate: birthDate ?? undefined, weightKg: weightKg ?? undefined, neutered: neutered ?? false }, photo },
          { onSuccess: ({ pet, photoSaved }) => onDone(pet, photoSaved) },
        )
      }
    />
  )
}
