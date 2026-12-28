import { useMutation, useQueryClient } from '@tanstack/react-query'
import { createPet, deletePet, updatePet } from '../lib/api/pets'
import { updateMe } from '../lib/api/users'
import type { PetProfile } from '../types/pet'
import { toCreate, type PetFormValues, petValues } from '../utils/pet'
import { ME_KEY } from './useMe'
import { PETS_KEY, savePhoto, type PhotoChange } from './usePets'

/** 처음 입력 화면에서 아직 저장하지 않은 아이. 화면을 나가면 사라진다. */
export interface PetDraft {
  key: string
  form: PetFormValues
  photo: PhotoChange
  /** 고른 사진이나 이미 저장된 사진의 주소 */
  photoUrl?: string | null
  /** 서버에 이미 있는 아이. 저장하다 끊긴 뒤 다시 시도할 때 두 번 등록하지 않게 한다. */
  petId?: number
}

/** 입력한 아이들과 닉네임을 한 번에 저장한다. 실패하면 다시 불러 이어서 저장할 수 있다. */
export function useOnboarding() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async ({ drafts, removed, nickname, onSaved }: { drafts: PetDraft[]; removed: PetProfile[]; nickname: string; onSaved: (key: string, petId: number) => void }) => {
      let photosSaved = true
      for (const d of drafts) {
        const values = petValues(d.form)
        let { petId } = d
        if (petId === undefined) {
          petId = (await createPet(toCreate(values, d.form.species))).petId
          onSaved(d.key, petId)
        } else await updatePet(petId, values)
        photosSaved = (await savePhoto(petId, d.photo)) && photosSaved
      }
      for (const p of removed) await deletePet(p.petId)
      return { me: await updateMe(nickname), photosSaved }
    },
    onSuccess: ({ me }) => qc.setQueryData(ME_KEY, me),
    // 저장하다 끊겼을 때도 서버에 생긴 아이를 알아야 다시 시도할 때 맞출 수 있다.
    onSettled: () => qc.invalidateQueries({ queryKey: PETS_KEY }),
  })
}
