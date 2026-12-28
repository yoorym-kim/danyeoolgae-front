import type { Track } from '../types/track'
import { COAT_SIZE, coatOf, type Coat } from '../utils/coat'

async function load(url: string): Promise<Coat> {
  // 화면의 <img>가 받아 둔 응답에는 CORS 헤더가 없어 다시 쓸 수 없다.
  const res = await fetch(url, { cache: 'no-store' })
  if (!res.ok) throw new Error(String(res.status))
  const image = await createImageBitmap(await res.blob())
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = COAT_SIZE
  const context = canvas.getContext('2d', { willReadFrequently: true })
  if (!context) throw new Error('canvas')
  context.imageSmoothingQuality = 'high'
  context.drawImage(image, 0, 0, COAT_SIZE, COAT_SIZE)
  image.close()
  return coatOf(context.getImageData(0, 0, COAT_SIZE, COAT_SIZE).data)
}

/** 사진을 읽지 못한 개체는 뺀다. 그 개체는 보호자가 직접 고른다. */
export async function loadCoats(tracks: Track[]): Promise<Record<number, Coat>> {
  const found = await Promise.all(tracks.map(async (t) => {
    try {
      return t.thumbnailUrl ? [[t.trackId, await load(t.thumbnailUrl)] as const] : []
    } catch {
      return []
    }
  }))
  return Object.fromEntries(found.flat())
}
