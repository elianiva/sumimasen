// Sprite composition: layers are stamped into a 16×24 token grid, resolved to palette ids with the
// chosen shading, run through the outline pass, then drawn with bandColors() so palette edits and
// the time band repaint every sprite.

import { bandColors } from '../../core/palette.js'
import { LAYOUT, BUILD, HEADS, EYES, MOUTHS, TORSOS, LEGS, SKIRTS, ARMS, OUTFITS } from './parts.js'
import { HAIR } from './hair.js'
import { propLayers } from './props.js'
import { OUTFIT_LEGS } from './cast.js'

export const FRAME_W = 16
export const FRAME_H = 24
export const ANIMS = { walk: 4, talk: 2, idle: 2, bow: 4 }
export const ANIM_FPS = { walk: 8, talk: 4, idle: 2, bow: 5 }
export const DIRECTIONS = ['down', 'up', 'left', 'right']

export const parseId = (id) => {
  const i = id.lastIndexOf('-')
  return [id.slice(0, i), Number(id.slice(i + 1))]
}
export const stepId = (id, delta) => {
  const [ramp, step] = parseId(id)
  return `${ramp}-${Math.max(0, Math.min(5, step + delta))}`
}
export const shadeId = (id) => stepId(id, -1)
export const lightId = (id) => stepId(id, 1)

const emptyGrid = () => Array.from({ length: FRAME_H }, () => Array(FRAME_W).fill(null))

function stamp(cells, rows, x, y) {
  for (let dy = 0; dy < rows.length; dy++) {
    const row = rows[dy]
    const yy = y + dy
    if (yy < 0 || yy >= FRAME_H) continue
    for (let dx = 0; dx < row.length; dx++) {
      const ch = row[dx]
      if (ch === '.' || ch === ' ') continue
      const xx = x + dx
      if (xx < 0 || xx >= FRAME_W) continue
      cells[yy][xx] = ch
    }
  }
}

const fitOverlay = (rows, build) => {
  if (build === 'standard') return rows
  if (build === 'slim') return rows.map((r) => [...r].slice(1, -1).join(''))
  return rows.map((r) => '.' + r + '.')
}

const torsoXFor = (build, view) => (view === 'side' ? BUILD[build].sideX : BUILD[build].torsoX)

function transformTorso(baseRows, build) {
  if (build === 'standard') return baseRows
  if (build === 'slim') return baseRows.map((r) => r.slice(1, -1))
  return baseRows.map((r) => r[0] + r + r[r.length - 1])
}

// Map chibi hair columns onto the narrower tall head while keeping two-pixel side locks.
const TALL_HAIR_COLS = [1, 2, 4, 5, 6, 7, 8, 9, 10, 11, 13, 14]
const toTallHair = (rows) =>
  rows.map((r) => {
    const out = Array(16).fill('.')
    for (let i = 0; i < TALL_HAIR_COLS.length; i++) {
      out[2 + i] = r[TALL_HAIR_COLS[i]] ?? '.'
    }
    return out.join('')
  })

const convertLegs = (rows, legKind) =>
  rows.map((r, i) => {
    if (legKind === 'skirt') return r.replaceAll('b', 's').replaceAll('B', 'S')
    if (legKind === 'shorts' && i >= 2) return r.replaceAll('b', 's').replaceAll('B', 'S')
    return r
  })

function poseFor(anim, frame, facing) {
  const pose = {
    bodyDy: 0,
    headDy: 0,
    headDx: 0,
    legsFrame: 1,
    mouthOpen: false,
    armDx: 0,
    deepBow: false,
  }
  if (anim === 'walk') {
    pose.legsFrame = frame % 4
    if (pose.legsFrame % 2 === 0) pose.bodyDy = 1
    if (facing === 'left') pose.armDx = [-1, 0, 1, 0][pose.legsFrame]
  } else if (anim === 'talk') {
    pose.mouthOpen = frame % 2 === 1
    if (facing === 'up' && frame % 2 === 1) pose.headDy = 1
  } else if (anim === 'idle') {
    if (frame % 2 === 1) pose.headDy = 1
  } else if (anim === 'bow') {
    const f = frame % 4
    if (f === 1 || f === 3) {
      pose.bodyDy = 1
      pose.headDy = 1
    } else if (f === 2) {
      pose.bodyDy = 1
      pose.headDy = 2
      pose.deepBow = true
    }
  }
  return pose
}

/** Compose one 16×24 frame into palette ids (or null), ready to draw with bandColors(). */
export function composeSprite(char, dir, opts = {}) {
  const {
    proportion = 'chibi',
    outline = 'full',
    shading = 'shaded',
    anim = 'idle',
    frame = 0,
  } = opts
  const facing = dir === 'right' ? 'left' : dir
  const view = facing === 'left' ? 'side' : facing
  const flip = dir === 'right'
  const L = LAYOUT[proportion] ?? LAYOUT.chibi
  const build = BUILD[char.body] ? char.body : 'standard'
  const B = BUILD[build]
  const outfit = char.outfit
  const legKind = OUTFIT_LEGS[outfit.style] ?? 'pants'
  const pose = poseFor(anim, frame, facing)
  const cells = emptyGrid()

  // Legs, with lower garment converted to skin for skirts and shorts.
  stamp(cells, convertLegs(LEGS[proportion][view][pose.legsFrame], legKind), L.legs.x, L.legs.y)
  if (legKind === 'skirt') {
    stamp(cells, SKIRTS[proportion][view], L.skirt.x, L.skirt.y)
  }

  // Torso + outfit details.
  const torsoY = L.torso.y + pose.bodyDy
  const torsoX = torsoXFor(build, facing)
  stamp(cells, transformTorso(TORSOS[proportion][view], build), torsoX, torsoY)
  const overlay = OUTFITS[outfit.style]?.[view]
  if (overlay) {
    if (overlay.top) {
      stamp(cells, fitOverlay(overlay.top, build), torsoX, torsoY)
    }
    if (overlay.bottom) {
      const rows = fitOverlay(overlay.bottom, build)
      stamp(cells, rows, torsoX, torsoY + (L.torso.rows - rows.length))
    }
  }

  // Props behind the arms (aprons, bags, held items, ball), then arms, then head, then front props.
  const layers = propLayers(char.prop, view, proportion, build)
  const stampLayer = (layer) => {
    const dy =
      layer.attach === 'ground'
        ? 0
        : layer.attach === 'head'
          ? pose.bodyDy + pose.headDy
          : pose.bodyDy
    const dx = layer.attach === 'head' ? pose.headDx : 0
    stamp(cells, layer.rows, layer.x + dx, layer.y + dy)
  }
  for (const layer of layers) {
    if (!layer.front) stampLayer(layer)
  }

  // Arms.
  const armShort = outfit.style === 'tee'
  let armRows = ARMS[proportion][armShort ? 'short' : 'long']
  if (outfit.style === 'vest') {
    armRows = armRows.map((r) => r.replaceAll('t', 'u').replaceAll('T', 'U'))
  }
  const armsY = L.armsY + pose.bodyDy
  if (facing === 'left') {
    stamp(cells, armRows, 7 + pose.armDx, armsY)
  } else {
    stamp(cells, armRows, B.armLeft, armsY)
    stamp(cells, armRows, B.armRight, armsY)
  }

  // Head. A deep bow facing the camera shows the top of the head instead of the face.
  const headYOffset = pose.bodyDy + pose.headDy
  const hideFace = pose.deepBow && view === 'down'
  if (!hideFace) {
    stamp(cells, HEADS[proportion][view], pose.headDx, L.head.skinY + headYOffset)
    if (facing !== 'up') {
      const eyeSet = EYES[view === 'side' ? 'side' : 'down']
      const eye = eyeSet[char.eyes] ?? eyeSet.bright
      stamp(cells, eye.rows, pose.headDx, L.head.eyeY + headYOffset + eye.dy)
      const mouth = MOUTHS[view === 'side' ? 'side' : 'down'][pose.mouthOpen ? 'open' : 'closed']
      stamp(cells, mouth, pose.headDx, L.head.mouthY + headYOffset)
    }
  }
  const hairView = hideFace ? 'up' : view
  let hairRows = (HAIR[char.hairStyle] ?? HAIR.short)[hairView]
  if (proportion === 'tall') hairRows = toTallHair(hairRows)
  stamp(cells, hairRows, pose.headDx, L.head.hairY + headYOffset)

  for (const layer of layers) {
    if (layer.front) stampLayer(layer)
  }

  const tokenGrid = flip ? cells.map((row) => [...row].reverse()) : cells
  const flat = shading === 'flat'
  const resolved = tokenGrid.map((row) =>
    row.map((ch) => (ch ? resolveToken(ch, char, flat) : null)),
  )
  return applyOutline(resolved, outline)
}

function resolveToken(ch, char, flat) {
  const o = char.outfit
  switch (ch) {
    case 's':
      return char.skin
    case 'S':
      return flat ? char.skin : shadeId(char.skin)
    case 'h':
      return char.hair
    case 'H':
      return flat ? char.hair : shadeId(char.hair)
    case 'I':
      return flat ? char.hair : lightId(char.hair)
    case 't':
      return o.top
    case 'T':
      return flat ? o.top : shadeId(o.top)
    case 'u':
      return o.accent
    case 'U':
      return flat ? o.accent : shadeId(o.accent)
    case 'b':
      return o.bottom
    case 'B':
      return flat ? o.bottom : shadeId(o.bottom)
    case 'f':
      return o.shoes
    case 'F':
      return flat ? o.shoes : shadeId(o.shoes)
    case 'p':
      return char.propColor
    case 'P':
      return flat ? char.propColor : shadeId(char.propColor)
    case 'q':
      return char.propAccent
    case 'Q':
      return flat ? char.propAccent : shadeId(char.propAccent)
    case 'e':
    case 'o':
      return 'ink-0'
    case 'w':
      return 'ink-5'
    case 'm':
      return 'ink-1'
    case 'r':
      return 'red-3'
    default:
      return null
  }
}

/** Add an outline around a composed grid. Selective outlines only the bottom and right edges. */
export function applyOutline(grid, style) {
  if (style === 'none') return grid
  const height = grid.length
  const width = grid[0].length
  const out = grid.map((row) => row.slice())
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      if (grid[y][x] !== null) continue
      const above = y > 0 ? grid[y - 1][x] : null
      const below = y < height - 1 ? grid[y + 1][x] : null
      const left = x > 0 ? grid[y][x - 1] : null
      const right = x < width - 1 ? grid[y][x + 1] : null
      if (above === null && below === null && left === null && right === null) continue
      if (style === 'full') {
        out[y][x] = 'ink-0'
      } else if (above !== null || left !== null) {
        // Selective outline: ink-0 on the shadow side, lit top and left edges stay open.
        out[y][x] = 'ink-0'
      }
    }
  }
  return out
}

/** Draw a composed sprite grid at (x, y) in art pixels. */
export function drawSprite(ctx, char, x, y, dir, opts = {}) {
  const grid = composeSprite(char, dir, opts)
  const palette = opts.palette ?? bandColors()
  for (let row = 0; row < FRAME_H; row++) {
    for (let col = 0; col < FRAME_W; col++) {
      const id = grid[row][col]
      if (!id) continue
      ctx.fillStyle = palette[id] ?? '#ff00ff'
      ctx.fillRect(x + col, y + row, 1, 1)
    }
  }
}

// ---------- Grass field & scenes ----------

const GRASS_TILES = [
  [
    'gggggggggggggggg',
    'gggggggggggggggg',
    'ggLggggggggggggg',
    'ggGggggggggggggg',
    'gggggggggggggggg',
    'gggggggggggLgggg',
    'gggggggggggGgggg',
    'gggggggggggggggg',
    'gggggggggggggggg',
    'ggggLggggggggggg',
    'ggggGggggggggggg',
    'gggggggggggggggg',
    'gggggggggggggggg',
    'gggggggggggggLgg',
    'gggggggggggggGgg',
    'gggggggggggggggg',
  ],
  [
    'gggggggggggggggg',
    'ggggggggLggggggg',
    'ggggggggGggggggg',
    'gggggggggggggggg',
    'gggggggggggggggg',
    'ggLggggggggggggg',
    'ggGggggggggggggg',
    'gggggggggggggggg',
    'gggggggggggggggg',
    'ggggggggggggLggg',
    'ggggggggggggGggg',
    'gggggggggggggggg',
    'gggggggggggggggg',
    'gggggggggggggggg',
    'gggggggggggggggg',
    'gggggggggggggggg',
  ],
  [
    'gggggggggggggggg',
    'gggggggggggggggg',
    'gggggggggggggggg',
    'ggggggggggLggggg',
    'ggggggggggGggggg',
    'gggggggggggggggg',
    'gggggggggggggggg',
    'gggggggggggggggg',
    'gggggggggggggggg',
    'gggggggggggggggg',
    'gggggggggggggggg',
    'gggggggggggggggg',
    'gggggggggggggggg',
    'gggggggggggggggg',
    'gggggggggggggggg',
    'gggggggggggggggg',
  ],
]

const GRASS_PALETTE = { g: 'green-3', G: 'green-2', L: 'green-4' }

function drawGrass(ctx, x0, y0, w, h, palette) {
  const tilePalette = {}
  for (const [k, id] of Object.entries(GRASS_PALETTE)) tilePalette[k] = palette[id] ?? '#ff00ff'
  for (let ty = 0; ty < Math.ceil(h / 16); ty++) {
    for (let tx = 0; tx < Math.ceil(w / 16); tx++) {
      const tile = GRASS_TILES[(tx * 7 + ty * 5) % GRASS_TILES.length]
      for (let y = 0; y < 16; y++) {
        const yy = y0 + ty * 16 + y
        if (yy >= y0 + h) break
        for (let x = 0; x < 16; x++) {
          const xx = x0 + tx * 16 + x
          if (xx >= x0 + w) break
          const ch = tile[y][x]
          ctx.fillStyle = tilePalette[ch]
          ctx.fillRect(xx, yy, 1, 1)
        }
      }
    }
  }
}

function drawShadow(ctx, cx, bottomY, palette) {
  ctx.fillStyle = palette['green-2'] ?? '#4c9a3f'
  const rows = [
    [cx - 3, 6],
    [cx - 4, 8],
    [cx - 4, 8],
  ]
  rows.forEach(([start, width], i) => {
    ctx.fillRect(start, bottomY - 2 + i, width, 1)
  })
}

export const STAGE_SIZE = 48

/** Draw the 48×48 grass stage with the character standing on the middle tile. */
export function drawStage(ctx, char, dir, opts, palette = bandColors()) {
  ctx.clearRect(0, 0, STAGE_SIZE, STAGE_SIZE)
  drawGrass(ctx, 0, 0, STAGE_SIZE, STAGE_SIZE, palette)
  drawShadow(ctx, 24, 30, palette)
  drawSprite(ctx, char, 16, 8, dir, { ...opts, palette })
}

/** Draw a single character in a 24×40 grass cell (used by the lineup and preset cards). */
export function drawGrassStanding(
  ctx,
  char,
  x,
  y,
  dir,
  opts,
  palette = bandColors(),
  cellW = 24,
  cellH = 40,
) {
  drawGrass(ctx, x, y, cellW, cellH, palette)
  const spriteX = x + Math.floor((cellW - FRAME_W) / 2)
  const spriteY = y + cellH - FRAME_H - 2
  drawShadow(ctx, spriteX + 8, spriteY + 22, palette)
  drawSprite(ctx, char, spriteX, spriteY, dir, { ...opts, palette })
}

export const LINEUP_W = 192
export const LINEUP_H = 40

export function drawLineup(ctx, castList, opts, frame, palette = bandColors()) {
  ctx.clearRect(0, 0, LINEUP_W, LINEUP_H)
  drawGrass(ctx, 0, 0, LINEUP_W, LINEUP_H, palette)
  castList.forEach((char, i) => {
    const slotX = i * 24
    drawShadow(ctx, slotX + 8 + 4, 13 + 22, palette)
    drawSprite(ctx, char, slotX + 4, 13, 'down', { ...opts, anim: 'walk', frame }, palette)
  })
}

export const SHEET_COLS = 12
export const SHEET_ROWS = 4
export const SHEET_W = SHEET_COLS * FRAME_W
export const SHEET_H = SHEET_ROWS * FRAME_H

const SHEET_LAYOUT = [
  ...Array.from({ length: 4 }, (_, i) => ({ anim: 'walk', frame: i })),
  ...Array.from({ length: 2 }, (_, i) => ({ anim: 'talk', frame: i })),
  ...Array.from({ length: 2 }, (_, i) => ({ anim: 'idle', frame: i })),
  ...Array.from({ length: 4 }, (_, i) => ({ anim: 'bow', frame: i })),
]

export function drawSheet(ctx, char, opts, activeAnim, activeDir, palette = bandColors()) {
  ctx.clearRect(0, 0, SHEET_W, SHEET_H)
  DIRECTIONS.forEach((dir, row) => {
    SHEET_LAYOUT.forEach((cell, col) => {
      drawSprite(ctx, char, col * FRAME_W, row * FRAME_H, dir, {
        ...opts,
        anim: cell.anim,
        frame: cell.frame,
        palette,
      })
    })
  })
  // Highlight the active animation's columns in the active direction row.
  ctx.fillStyle = palette['gold-4'] ?? '#f6b93b'
  const row = DIRECTIONS.indexOf(activeDir)
  if (row < 0) return
  SHEET_LAYOUT.forEach((cell, col) => {
    if (cell.anim !== activeAnim) return
    const x = col * FRAME_W
    const y = row * FRAME_H
    ctx.fillRect(x, y, FRAME_W, 1)
    ctx.fillRect(x, y + FRAME_H - 1, FRAME_W, 1)
    ctx.fillRect(x, y, 1, FRAME_H)
    ctx.fillRect(x + FRAME_W - 1, y, 1, FRAME_H)
  })
}
