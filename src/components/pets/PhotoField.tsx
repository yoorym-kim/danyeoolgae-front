import { useEffect, useState } from 'react'
import type { PhotoChange } from '../../hooks/usePets'
import type { PetFace } from '../../types/pet'
import { PHOTO_TYPES, toProfilePhoto } from '../../utils/photo'
import Icon from '../common/Icon'
import PetAvatar from './PetAvatar'

interface Props {
  /** 지금 저장된 사진과, 사진이 없을 때 얼굴을 고를 품종 */
  pet: PetFace
  value: PhotoChange
  onChange: (photo: PhotoChange) => void
}

export default function PhotoField({ pet, value, onChange }: Props) {
  const [error, setError] = useState('')
  const [preview, setPreview] = useState<string>()

  useEffect(() => () => {
    if (preview) URL.revokeObjectURL(preview)
  }, [preview])

  const photoUrl = value === undefined ? pet.photoUrl : value && preview
  const pick = async (file: File) => {
    setError('')
    try {
      const photo = await toProfilePhoto(file)
      setPreview(URL.createObjectURL(photo))
      onChange(photo)
    } catch {
      setError('열 수 없는 사진이에요. JPG나 PNG 사진을 골라 주세요')
    }
  }

  return (
    <div className="flex flex-col items-center gap-2">
      <PetAvatar pet={{ ...pet, photoUrl }} className="size-32 rounded-full border-4 border-white shadow-card" />
      <div className="flex gap-2">
        <label className="btn-small cursor-pointer gap-1.5 has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-plum">
          <Icon name="camera" className="size-5" />
          {photoUrl ? '사진 바꾸기' : '사진 넣기 (선택)'}
          <input
            type="file"
            accept={PHOTO_TYPES}
            className="sr-only"
            onChange={(e) => {
              const file = e.target.files?.[0]
              if (file) void pick(file)
              e.target.value = ''
            }}
          />
        </label>
        {photoUrl && (
          // 저장된 사진이 없었으면 고른 것만 취소한다.
          <button type="button" onClick={() => onChange(pet.photoUrl ? null : undefined)} className="btn-small">사진 빼기</button>
        )}
      </div>
      {error && <p role="alert" className="text-sm text-danger">{error}</p>}
    </div>
  )
}
