/** 글자 하나가 점 하나인 그림. 점(.)은 빈칸이다. */
export type PixelRows = readonly string[]

/** 왼쪽 절반만 그린 그림을 좌우 대칭으로 펼친다. */
export const mirror = (rows: PixelRows): string[] => rows.map((r) => r + [...r].reverse().join(''))

/** 같은 글자의 점을 가로로 이어 SVG path 하나로 만든다. 점마다 사각형을 두지 않아 요소가 적다. */
export function pixelPath(rows: PixelRows, char: string): string {
  let d = ''
  rows.forEach((row, y) => {
    for (let x = 0; x < row.length; x++) {
      if (row[x] !== char) continue
      const start = x
      while (row[x + 1] === char) x++
      d += `M${start} ${y}h${x - start + 1}v1h-${x - start + 1}z`
    }
  })
  return d
}

/** 그림에 쓰인 글자들 */
export const pixelChars = (rows: PixelRows): string[] => [...new Set(rows.join(''))].filter((c) => c !== '.')
