import { mirror, type PixelRows } from '../../utils/pixel'

// k 테두리와 눈코, f 털, a 귀, w 주둥이, p 볼, r 혀, b 목줄, y 이름표

const DOWN = [
  '........',
  '....kkkk',
  '..kkffff',
  '.kakffff',
  'kaakffff',
  'kaakffff',
  'kaakfkff',
  'kaakfkff',
  'kaakffww',
  'kaakppwk',
  '.kkkffwk',
  '...kffwr',
  '....kkkr',
  '.....kbb',
  '....kfff',
  '....kfff',
]
const UP = [
  '..kk....',
  '.kaak...',
  '.kaaakkk',
  '.kaaffff',
  '.kafffff',
  '.kffffff',
  '.kfffkff',
  '.kfffkff',
  '.kffffww',
  '.kfppfwk',
  '..kfffwk',
  '...kffwr',
  '....kkkr',
  '.....kbb',
  '....kfff',
  '....kfff',
]
const CURLY = [
  '....kk.k',
  '...kaaka',
  '..kaaaaa',
  '.kaaaaaa',
  'kaakafaf',
  'kaakffff',
  'kaakfkff',
  'kaakfkff',
  'kaakffww',
  'kaakppwk',
  '.kkkffwk',
  '...kffwr',
  '....kkkr',
  '.....kbb',
  '....kfff',
  '....kfff',
]

/** 사진이 없는 아이의 얼굴. 귀 모양으로 나눈다. */
export const FACES: Record<'up' | 'down' | 'curly', PixelRows> = { up: mirror(UP), down: mirror(DOWN), curly: mirror(CURLY) }

/** 창가에 앉아 기다리는 강아지 */
export const SITTING_DOG: PixelRows = mirror([
  '.......kkkkkk',
  '.....kkffffff',
  '..kkkffffffff',
  '.kaaakfffffff',
  'kaaaakfffffff',
  'kaaaakfffffff',
  'kaaaakffkkfff',
  'kaaaakffkkfff',
  'kaaaakfffffww',
  'kaaaakppffwkk',
  '.kaaakppffwkk',
  '..kkkkffffwwk',
  '.....kkffffrr',
  '......kkkkkrr',
  '.....kbbbbbbb',
  '.....kffffbyy',
  '....kfffffbyy',
  '....kffffffff',
  '...kfffffffff',
  '...kffffkffff',
  '...kffffkffff',
  '..kfffffkffff',
  '..kfffffkkkkk',
  '..kkkkkkk....',
])

/** 창틀에 앉아 기다리는 고양이. s는 줄무늬 */
export const SITTING_CAT: PixelRows = mirror([
  '..k........',
  '.kak.......',
  '.kaak......',
  '.kaaakkkkkk',
  '.kafffffsfs',
  '.kffffffsfs',
  'kffffffffff',
  'kfffkkfffff',
  'kfffkkfffff',
  'ksffkkffffw',
  'kffpppfffwr',
  'ksfpppffwwk',
  '.kfffffwwkw',
  '..kkffffwww',
  '....kkkkkkk',
  '....kbbbbbb',
  '....kfffwby',
  '...kffffwww',
  '...ksfffwww',
  '..kffffffww',
  '..ksffkffff',
  '..kfffkffff',
  '..kkkkkkkkk',
])

/** 발톱 자국이 있는 강아지 발자국과, 발톱이 없는 작은 고양이 발자국 */
export const DOG_PAW: PixelRows = ['..#..#..', '..#..#..', '#......#', '#..##..#', '..####..', '.######.', '..#..#..']
export const CAT_PAW: PixelRows = ['.#.#.', '#...#', '.###.', '.###.']
