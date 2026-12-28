import { useCreatePet } from '../../hooks/usePets'
import type { PetProfile } from '../../types/pet'
import { EMPTY_PET, toCreate } from '../../utils/pet'
import PetForm from './PetForm'

interface Props {
  onDone: (pet: PetProfile, photoSaved: boolean) => void
  onCancel?: () => void
}

/** 바로 저장하는 등록 폼. */
export default function RegisterPet({ onDone, onCancel }: Props) {
  const { mutate, isPending, error } = useCreatePet()
  return (
    <PetForm
      initial={EMPTY_PET}
      submitLabel="등록하기"
      pendingLabel="등록 중…"
      isPending={isPending}
      error={error?.message}
      onCancel={onCancel}
      onSubmit={(values, photo, species) => mutate({ values: toCreate(values, species), photo }, { onSuccess: ({ pet, photoSaved }) => onDone(pet, photoSaved) })}
    />
  )
}
