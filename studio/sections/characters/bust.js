// A hand-authored 32×32 dialogue bust for the cast, separate from the 16×24 walk sprite. It layers
// shoulders, outfit, neck, face, hair, eyes, mouth, and role props using palette-id tokens, then
// applies the same shading and outline direction as the sprites.
//
// Tokens: s/S/d skin + shade + deep shade, h/H/I hair + shade + highlight, t/T top + shade,
// u/U accent + shade, p/P/q/Q prop base/accent + shade, e/o ink line, w white, m mouth line,
// r/R mouth interior.

import { bandColors } from '../../core/palette.js'
import { shadeId, lightId, stepId, applyOutline } from './sprites.js'

export const BUST_SIZE = 32

const emptyGrid = () => Array.from({ length: BUST_SIZE }, () => Array(BUST_SIZE).fill(null))

function stamp(cells, rows, x, y, clip = false) {
  for (let dy = 0; dy < rows.length; dy++) {
    const yy = y + dy
    if (yy < 0 || yy >= BUST_SIZE) continue
    const row = rows[dy]
    for (let dx = 0; dx < row.length; dx++) {
      const ch = row[dx]
      if (ch === '.' || ch === ' ') continue
      const xx = x + dx
      if (xx < 0 || xx >= BUST_SIZE) continue
      if (clip && cells[yy][xx] === null) continue
      cells[yy][xx] = ch
    }
  }
}

const mirrorRows = (rows) => rows.map((row) => [...row].reverse().join(''))

// ---------- Head ----------

const FACE = [
  '.....sssssssS.....',
  '...sssssssssssS...',
  '..sssssssssssssS..',
  '.sssssssssssssssS.',
  '.sssssssssssssssS.',
  'sssssssssssssssssS',
  'sssssssssssssssssS',
  'sssssssssssssssssS',
  'sssssssssssssssssS',
  'sssssssssssssssssS',
  'sssssssssssssssssS',
  'sssssssssssssssssS',
  'sssssssssssssssssS',
  '.sssssssssssssssS.',
  '.sssssssssssssssS.',
  '...sssssssssssS...',
  '.....sssssssS.....',
]

const EARS_LEFT = ['sS', 'sS', 'sS']
const EARS_RIGHT = mirrorRows(EARS_LEFT)
const NECK = ['sssssS', 'sssssS', 'sssssS', 'sssssS', 'sssssS']

// ---------- Eyes ----------

const EYES = {
  bright: {
    y: 13,
    xLeft: 10,
    xRight: 18,
    left: ['.ee.', 'wwee', 'weee', 'eeee', '.ee.'],
    right: ['.ee.', 'wwee', 'weee', 'eeee', '.ee.'],
  },
  dot: {
    y: 14,
    xLeft: 11,
    xRight: 19,
    left: ['ee', 'ee', 'ee'],
    right: ['ee', 'ee', 'ee'],
  },
  happy: {
    y: 14,
    xLeft: 10,
    xRight: 18,
    left: ['.ee.', 'e..e'],
    right: ['.ee.', 'e..e'],
  },
  sleepy: {
    y: 14,
    xLeft: 10,
    xRight: 18,
    left: ['eeee', '.ee.'],
    right: ['eeee', '.ee.'],
  },
  glasses: {
    y: 13,
    xLeft: 9,
    xRight: 17,
    left: ['.oooo.', 'ow...o', 'o.ee.o', 'o.ee.o', '.oooo.'],
    right: ['.oooo.', 'ow...o', 'o.ee.o', 'o.ee.o', '.oooo.'],
    extra: [
      { x: 15, y: 15, rows: ['oo'] },
      { x: 7, y: 14, rows: ['oo'] },
      { x: 23, y: 14, rows: ['oo'] },
    ],
  },
}

const MOUTHS = {
  closed: { x: 13, y: 19, rows: ['m....m', '.mmmm.'] },
  open: { x: 14, y: 19, rows: ['mmmm', 'mrrm', '.mm.'] },
}

// ---------- Hair (24-wide grids stamped at x = 4) ----------

const HAIR = {
  short: {
    layers: [
      {
        x: 4,
        y: 2,
        rows: [
          '......hhhhhhhhhhhh......',
          '....hhhhhhhhhhhhhhhh....',
          '..hhIhhhhhhhhhhhhhhHHH..',
          '.hhhhhhhhhhhhhhhhhhHHHH.',
          '.hhhhhhhhhhhhhhhhhhHHHH.',
          '.hhIhhhhhhhhhhhhhhhHHHH.',
          '.hhhhhhhhhhhhhhhhhhHHHH.',
          '.hhhhhhhhhhhhhhhhhhHHHH.',
          '.hhhhhhhhhhhh..hhhhHHHH.',
          '.hhh.........hhh....HHH.',
          '.hhh................HHH.',
          '.hh..................HH.',
          '.h....................H.',
        ],
      },
    ],
  },
  messy: {
    layers: [
      {
        x: 4,
        y: 1,
        rows: [
          '.....hh...hh....hh......',
          '...hhhhhhhhhhhhhhhhh....',
          '.hhhhhhhhhhhhhhhhhhhHHH.',
          '.hhIhhhhhhhhhhhhhhhhHHH.',
          'hhhhhhhhhhhhhhhhhhhhHHHH',
          '.hhIhhhhhhhhhhhhhhhhHHH.',
          '.hhhhhhhhhhhhhhhhhhhHHH.',
          '.hhhh.hhh.hhh.hhh.hhhhh.',
          '.hhh.........hhh....HHH.',
          '.hhh................HHH.',
          '.hh..................HH.',
          '.h....................H.',
        ],
      },
    ],
  },
  bob: {
    layers: [
      {
        x: 4,
        y: 2,
        rows: [
          '......hhhhhhhhhhhh......',
          '....hhhhhhhhhhhhhhhh....',
          '..hhIhhhhhhhhhhhhhhHHH..',
          '.hhhhhhhhhhhhhhhhhhHHHH.',
          'hhhhhhhhhhhhhhhhhhhhHHHH',
          'hhhIhhhhhhhhhhhhhhhhHHHH',
          'hhhhhhhhhhhhhhhhhhhhHHHH',
          'hhhhhhhhhhhhhhhhhhhhHHHH',
          'hhhhhhhhhhhhhhhhhhhhHHHH',
          'hhhh................HHHH',
          'hhhh................HHHH',
          'hhhh................HHHH',
          'hhhh................HHHH',
          'hhhh................HHHH',
          'hhhh................HHHH',
          'hhhh................HHHH',
          'hhhh................HHHH',
          'hhhh................HHHH',
          'hhhh................HHHH',
          'hhhh................HHHH',
          '.hhh................HHH.',
          '..hh................HH..',
        ],
      },
    ],
  },
  bun: {
    layers: [
      {
        x: 4,
        y: 1,
        rows: [
          '..........hhhh..........',
          '........hhhhhhhh........',
          '.......hhIhhhhhhh.......',
          '.......huuuuuuuuh.......',
          '....hhhhhhhhhhhhhhhh....',
          '..hhIhhhhhhhhhhhhhhHHH..',
          '.hhhhhhhhhhhhhhhhhhHHHH.',
          '.hhhhhhhhhhhhhhhhhhHHHH.',
          '.hhIhhhhhhhhhhhhhhhHHHH.',
          '.hhhhhhhhhhhhhhhhhhHHHH.',
          '.hhhhhhhhhhhh..hhhhHHHH.',
          '.hhh.........hhh....HHH.',
          '.hhh................HHH.',
          '.hh..................HH.',
        ],
      },
    ],
  },
  ponytail: {
    layers: [
      {
        x: 4,
        y: 2,
        rows: [
          '......hhhhhhhhhhhh......',
          '....hhhhhhhhhhhhhhhh....',
          '..hhIhhhhhhhhhhhhhhHHH..',
          '.hhhhhhhhhhhhhhhhhhHHHH.',
          '.hhhhhhhhhhhhhhhhhhHHHH.',
          '.hhIhhhhhhhhhhhhhhhHHHH.',
          '.hhhhhhhhhhhhhhhhhhHHHH.',
          '.hhhhhhhhhhhhhhhhhhHHHH.',
          '.hhhhhhhhhhhh..hhhhHHHH.',
          '.hhh.........hhh....HHH.',
          '.hhh................HHH.',
        ],
      },
      {
        x: 24,
        y: 8,
        rows: [
          '..uuuu',
          '.hhhhh',
          '.hhhhH',
          '.hhhHH',
          '.hhhHH',
          '..hhHH',
          '..hHHH',
          '...hHH',
          '...HHH',
          '..hhHH',
          '..hHHH',
          '.hhHH.',
          '.hHH..',
          'hhH...',
          'hHH...',
        ],
      },
    ],
  },
  bandana: {
    layers: [
      {
        x: 4,
        y: 8,
        rows: [
          '.hhhhhhhhhhhhhhhhhhHHHH.',
          '.hhhhhhhhhhhhhhhhhhHHHH.',
          '.hhhhhhhhhhhh..hhhhHHHH.',
          '.hhh.........hhh....HHH.',
          '.hhh................HHH.',
          '.hh..................HH.',
          '.h....................H.',
        ],
      },
      {
        x: 4,
        y: 2,
        rows: [
          '.......uuuuuuuuuu.......',
          '....uuuuuuuuuuuuuuUU....',
          '..uuuuuuuuuuuuuuuuUUUU..',
          '.uuuuuuuuuuuuuuuuuuUUUU.',
          '.uuuuUUuuuuuuuuuuuuUUUU.',
          '.uuuuuuuuuuuuuuuuuuUUUU.',
          '.uuuuuuuuuuuuuuuuuuUUUU.',
          '.uuuuuuuuuuuuuuuuuuUUUU.',
        ],
      },
      {
        x: 24,
        y: 5,
        rows: ['....uu', '..uuUU', '.uuUU.', '...uU.', '...uU.', '....uU', '....uU', '....uu'],
      },
    ],
  },
  crop: {
    layers: [
      {
        x: 4,
        y: 3,
        rows: [
          '.......hhhhhhhhhh.......',
          '....hhhhhhhhhhhhhhhh....',
          '..hhIhhhhhhhhhhhhhhHHH..',
          '.hhhhhhhhhhhhhhhhhhHHHH.',
          '.hhhhhhhhhhhhhhhhhhHHHH.',
          '.hhhhhhhhhhhhhhhhhhHHHH.',
          '.hhhhhhhhhhhhhhhhhhHHHH.',
          '.hhh................HHH.',
          '.hh..................HH.',
          '.h....................H.',
          '..h..................H..',
        ],
      },
    ],
  },
}

// ---------- Shoulders and outfits (20-wide overlays stamped at x = 6, y = 24) ----------

const SHOULDER_WIDTHS = {
  slim: [8, 12, 16, 18, 20, 20, 20],
  standard: [10, 16, 20, 22, 24, 24, 24],
  broad: [12, 20, 24, 26, 28, 28, 28],
}

const OUTFITS = {
  tee: {
    base: 't',
    rows: [
      '......u......u......',
      '.....uu......uu.....',
      '......uuuuuuuu......',
      '....................',
      '....................',
      '....................',
      '....................',
    ],
  },
  hoodie: {
    base: 't',
    rows: [
      '.....TT......TT.....',
      '....TTT......TTT....',
      '.....TT.u..u.TT.....',
      '........u..u........',
      '........u..u........',
      '........U..U........',
      '....................',
    ],
  },
  shirt: {
    base: 't',
    rows: [
      '......u......u......',
      '.......u....u.......',
      '........ussu........',
      '.........TT.........',
      '.........uT.........',
      '.........TT.........',
      '.........uT.........',
    ],
  },
  vest: {
    base: 'u',
    rows: [
      '....ttt......ttT....',
      '...tttT......TttT...',
      '..ttttT......TtttT..',
      '.ttttttT....TtttttT.',
      'ttttttttT..TtttttttT',
      'tttttttttTTttttttttT',
      'tttttttttTTtttttttTT',
    ],
  },
  uniform: {
    base: 't',
    rows: [
      '......uu....uu......',
      '..uuu.uu....uu.uuu..',
      '..uuu....uu....uuu..',
      '.........uU.........',
      '.........uU.........',
      '.........uU.........',
      '.........uU.........',
    ],
  },
  cardigan: {
    base: 't',
    rows: [
      '......T......T......',
      '.......T....T.......',
      '.......TuuuuT.......',
      '.......TuuuuT.......',
      '.......TuuuuT.......',
      '.......TuuuuT.......',
      '.......TuuuuT.......',
    ],
  },
  dress: {
    base: 't',
    rows: [
      '.....uuu....uuu.....',
      '....uuu..UU..uuu....',
      '....uu..uUUu..uu....',
      '....................',
      '....................',
      '....................',
      '....................',
    ],
  },
}

// ---------- Role props ----------

const APRON = [
  '.....pp......pp.....',
  '.....pp......pp.....',
  '...qqqqqqqqqqqqqq...',
  '...ppppppppppppPP...',
  '...ppppqqqqqqppPP...',
  '...ppppppppppppPP...',
  '...pppppppppppPPPP..',
]

const SCHOOLBAG = [
  '....pP........pP....',
  '....pP........pP....',
  '....pP........pP....',
  '....qP........qP....',
  '....pP........pP....',
  '....pP........pP....',
  '....pP........pP....',
]

const CAP = [
  '........pppppppp........',
  '.....pppppppppppppp.....',
  '...ppppppppppppppppPP...',
  '..ppppppppppppppppPPPP..',
  '..qqqqqqqqqqqqqqqqqQQQ..',
  '.qqqqqqqqqqqqqqqqqQQQQ..',
  '....QQQQQQQQQQQQQQQQ....',
]

// ---------- Composition ----------

function stampShoulders(cells, build, baseToken) {
  const widths = SHOULDER_WIDTHS[build] ?? SHOULDER_WIDTHS.standard
  const shade = baseToken === 'u' ? 'U' : 'T'
  widths.forEach((width, index) => {
    const y = 24 + index
    const x0 = 16 - width / 2
    const x1 = x0 + width - 1
    for (let x = x0; x <= x1; x++) cells[y][x] = baseToken
    for (let x = x1 - 1; x <= x1; x++) cells[y][x] = shade
  })
}

function resolveToken(ch, char, flat) {
  const o = char.outfit
  const shade = (id) => (flat ? id : shadeId(id))
  switch (ch) {
    case 's':
      return char.skin
    case 'S':
      return shade(char.skin)
    case 'd':
      return flat ? char.skin : stepId(char.skin, -2)
    case 'h':
      return char.hair
    case 'H':
      return shade(char.hair)
    case 'I':
      return flat ? char.hair : lightId(char.hair)
    case 't':
      return o.top
    case 'T':
      return shade(o.top)
    case 'u':
      return o.accent
    case 'U':
      return shade(o.accent)
    case 'p':
      return char.propColor
    case 'P':
      return shade(char.propColor)
    case 'q':
      return char.propAccent
    case 'Q':
      return shade(char.propAccent)
    case 'e':
    case 'o':
      return 'ink-0'
    case 'w':
      return 'ink-5'
    case 'm':
      return 'ink-1'
    case 'r':
      return 'red-2'
    case 'R':
      return 'red-1'
    default:
      return null
  }
}

/** Compose the 32×32 dialogue bust into palette ids (or null) for the current character. */
export function composeBust(char, opts = {}, talkOpen = false) {
  const { outline = 'full', shading = 'shaded' } = opts
  const cells = emptyGrid()
  const outfit = OUTFITS[char.outfit?.style] ?? OUTFITS.tee
  stampShoulders(cells, char.body, outfit.base)
  stamp(cells, NECK, 13, 21)
  stamp(cells, outfit.rows, 6, 24, true)
  if (char.prop === 'apron') stamp(cells, APRON, 6, 24, true)
  if (char.prop === 'schoolbag') stamp(cells, SCHOOLBAG, 6, 24, true)

  stamp(cells, FACE, 7, 6)
  stamp(cells, EARS_LEFT, 5, 14)
  stamp(cells, EARS_RIGHT, 25, 14)

  const hair = HAIR[char.hairStyle] ?? HAIR.short
  for (const layer of hair.layers) stamp(cells, layer.rows, layer.x, layer.y)

  const eyes = EYES[char.eyes] ?? EYES.bright
  stamp(cells, eyes.left, eyes.xLeft, eyes.y)
  stamp(cells, eyes.right, eyes.xRight, eyes.y)
  for (const extra of eyes.extra ?? []) stamp(cells, extra.rows, extra.x, extra.y)

  const mouth = talkOpen ? MOUTHS.open : MOUTHS.closed
  stamp(cells, mouth.rows, mouth.x, mouth.y)

  if (char.prop === 'cap') stamp(cells, CAP, 4, 2)

  const flat = shading === 'flat'
  const resolved = cells.map((row) => row.map((ch) => (ch ? resolveToken(ch, char, flat) : null)))
  return applyOutline(resolved, outline)
}

/** Draw the 32×32 bust into a 32×32 context (or a scaled context for thumbnails). */
export function drawBust(ctx, char, opts = {}, palette = bandColors(), talkOpen = false) {
  const grid = composeBust(char, opts, talkOpen)
  for (let y = 0; y < BUST_SIZE; y++) {
    for (let x = 0; x < BUST_SIZE; x++) {
      const id = grid[y][x]
      if (!id) continue
      ctx.fillStyle = palette[id] ?? '#ff00ff'
      ctx.fillRect(x, y, 1, 1)
    }
  }
}
