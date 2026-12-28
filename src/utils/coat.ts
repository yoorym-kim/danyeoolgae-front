/** 개체 사진의 털색 분포. 사진 가장자리는 바닥이나 벽이 많아 가운데 타원만 보고, 가운데일수록 크게 센다. */
export type Coat = Map<number, number>
/** 사진을 이 크기로 줄여서 본다. */
export const COAT_SIZE = 32
const RADIUS = 0.6
const LIGHT_STEP = 20
const COLOR_STEP = 15

const linear = (v: number) => (v / 255 <= 0.04045 ? v / 255 / 12.92 : ((v / 255 + 0.055) / 1.055) ** 2.4)
const curve = (t: number) => (t > 0.008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116)

/** 눈으로 느끼는 차이와 비슷한 색 좌표(CIELAB) */
function lab(red: number, green: number, blue: number): [number, number, number] {
  const [r, g, b] = [linear(red), linear(green), linear(blue)]
  const x = curve((0.4124 * r + 0.3576 * g + 0.1805 * b) / 0.9505)
  const y = curve(0.2126 * r + 0.7152 * g + 0.0722 * b)
  const z = curve((0.0193 * r + 0.1192 * g + 0.9505 * b) / 1.089)
  return [116 * y - 16, 500 * (x - y), 200 * (y - z)]
}

export function coatOf(rgba: ArrayLike<number>): Coat {
  const coat: Coat = new Map()
  const half = COAT_SIZE / 2
  let total = 0
  for (let i = 0; i < COAT_SIZE * COAT_SIZE; i++) {
    const far = Math.hypot(((i % COAT_SIZE) - half + 0.5) / half, (Math.floor(i / COAT_SIZE) - half + 0.5) / half)
    if (far > RADIUS) continue
    const [l, a, b] = lab(rgba[i * 4], rgba[i * 4 + 1], rgba[i * 4 + 2])
    const at = [l / LIGHT_STEP, (a + 120) / COLOR_STEP, (b + 120) / COLOR_STEP]
    const weight = 1 - (far / RADIUS) * 0.5
    total += weight
    // 색이 칸의 경계에 걸려도 갑자기 달라지지 않게 가까운 칸에 나눠 담는다.
    for (let near = 0; near < 8; near++) {
      let share = weight
      let key = 0
      at.forEach((v, axis) => {
        const up = (near >> axis) & 1
        share *= up ? v % 1 : 1 - (v % 1)
        key = key * 32 + Math.floor(v) + up
      })
      if (share > 0) coat.set(key, (coat.get(key) ?? 0) + share)
    }
  }
  for (const [key, v] of coat) coat.set(key, v / total)
  return coat
}

/** 0이면 같은 색, 1이면 겹치는 색이 없다. */
export function coatGap(a: Coat, b: Coat): number {
  let same = 0
  for (const [key, v] of a) same += Math.min(v, b.get(key) ?? 0)
  return Math.max(0, 1 - same)
}
