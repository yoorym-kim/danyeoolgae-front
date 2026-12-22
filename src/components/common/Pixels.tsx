import { pixelChars, pixelPath, type PixelRows } from '../../utils/pixel'

/** 점 그림 하나. colors에 없는 글자는 현재 글자 색으로 칠한다. 자리는 부모 svg 안에서 x, y로 정한다. */
export default function Pixels({ rows, colors = {}, x = 0, y = 0 }: { rows: PixelRows; colors?: Record<string, string>; x?: number; y?: number }) {
  return (
    <g transform={`translate(${x} ${y})`} shapeRendering="crispEdges">
      {pixelChars(rows).map((c) => <path key={c} d={pixelPath(rows, c)} fill={colors[c] ?? 'currentColor'} />)}
    </g>
  )
}
