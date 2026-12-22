/** 저장할 사진의 한 변(px) */
const SIZE = 512

export const PHOTO_TYPES = 'image/jpeg,image/png,image/webp'

/** 가로·세로 가운데를 정사각형으로 자른 영역 */
export function centerSquare(width: number, height: number) {
  const side = Math.min(width, height)
  return { x: Math.floor((width - side) / 2), y: Math.floor((height - side) / 2), side }
}

/** 프로필 크기로 줄인다. 다시 그리면서 사진에 들어 있던 위치 정보도 사라진다. */
export async function toProfilePhoto(file: Blob): Promise<Blob> {
  const image = await createImageBitmap(file)
  try {
    const { x, y, side } = centerSquare(image.width, image.height)
    const size = Math.min(SIZE, side)
    const canvas = document.createElement('canvas')
    canvas.width = canvas.height = size
    const ctx = canvas.getContext('2d')!
    // JPEG에는 투명이 없어 빈 곳이 검게 나온다.
    ctx.fillStyle = '#fff'
    ctx.fillRect(0, 0, size, size)
    ctx.drawImage(image, x, y, side, side, 0, 0, size, size)
    return await new Promise((resolve, reject) => canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('사진을 만들 수 없어요'))), 'image/jpeg', 0.88))
  } finally {
    image.close()
  }
}
