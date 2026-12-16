// Pixel rendering for the Type section. Text is drawn at art-pixel size on internal canvases
// (480 × 270 for the game screen, 208 × 136 for font cards), optionally snapped to crisp alpha,
// then upscaled by a whole number with smoothing off. Every colour is a palette id.

import { hexToRgb } from '../../core/palette.js'
import { BAND_TIMES, LINES, sceneScript } from './fonts.js'

const SNAP_THRESHOLD = 112
const RUBY_THRESHOLD = 72

export const fontString = (weight, size, family) => `${weight} ${size}px ${family}`

let measureCtx = null
export const getMeasureCtx = () => {
  if (!measureCtx) {
    const canvas = document.createElement('canvas')
    canvas.width = 8
    canvas.height = 8
    measureCtx = canvas.getContext('2d')
  }
  return measureCtx
}

const tokenize = (segments) => {
  const tokens = []
  for (const seg of segments) {
    if (seg.r) {
      tokens.push({ t: seg.t, r: seg.r })
      continue
    }
    const parts = seg.t.match(/[A-Za-z0-9０-９:]+|\s|[^\s]/gu) ?? []
    for (const part of parts) {
      tokens.push({ t: part, space: /^\s$/u.test(part) })
    }
  }
  return tokens
}

/** Lay out rich Japanese text with optional furigana, wrapping at `maxWidth` art pixels. */
export const layoutRich = (segments, opts) => {
  const ctx = opts.ctx ?? getMeasureCtx()
  const {
    family,
    size,
    weight,
    maxWidth = Number.POSITIVE_INFINITY,
    furiganaSize = Math.max(4, Math.round(size * 0.4)),
    placement = 'above',
  } = opts
  const raw = tokenize(segments)
  const hasRuby = raw.some((token) => token.r)

  ctx.font = fontString(weight, size, family)
  for (const token of raw) {
    token.baseW = ctx.measureText(token.t).width
    token.baseAdvance = token.baseW
    token.rw = 0
    token.advance = token.baseW
    if (token.r) {
      ctx.font = fontString(weight, furiganaSize, family)
      token.rw = ctx.measureText(token.r).width
      if (placement === 'after') {
        const parens = ctx.measureText('（').width + ctx.measureText('）').width
        token.extra = parens + token.rw
        token.advance = token.baseW + token.extra
      } else {
        token.advance = token.baseW
      }
      ctx.font = fontString(weight, size, family)
    }
  }

  const baseH = Math.max(size + 2, Math.ceil(size * 1.22))
  const rubyH = hasRuby && placement !== 'after' ? furiganaSize + 1 : 0
  const lineHeight = baseH + rubyH

  const lines = []
  let line = []
  let x = 0
  for (const token of raw) {
    if (token.space && line.length === 0) continue
    if (line.length > 0 && x + token.advance > maxWidth) {
      lines.push({ tokens: line, width: x })
      line = []
      x = 0
      if (token.space) continue
    }
    line.push({ ...token, x })
    x += token.advance
  }
  if (line.length > 0) lines.push({ tokens: line, width: x })

  const width = lines.reduce((max, item) => Math.max(max, item.width), 0)
  const height = lines.length * lineHeight
  return {
    lines,
    width,
    height,
    baseH,
    rubyH,
    lineHeight,
    size,
    furiganaSize,
    placement,
    weight,
    family,
    hasRuby,
  }
}

export const layoutSingle = (text, opts) =>
  layoutRich([{ t: text }], { ...opts, maxWidth: Number.POSITIVE_INFINITY })

/** Draw a laid-out layout in white on the current context (used as an alpha mask). */
export const drawLayout = (ctx, layout, part = 'all') => {
  const {
    lines,
    size,
    furiganaSize,
    placement,
    weight,
    family,
    baseH,
    rubyH,
    lineHeight,
    hasRuby,
  } = layout
  const drawBase = part !== 'ruby'
  const drawRuby = part !== 'base'
  ctx.save()
  ctx.textAlign = 'left'
  ctx.textBaseline = 'top'
  ctx.fillStyle = '#fff'
  for (let i = 0; i < lines.length; i++) {
    const lineTop = i * lineHeight
    const baseTop = lineTop + (hasRuby && placement === 'above' ? rubyH : 0)
    const pad = Math.floor((baseH - size) / 2)
    const baseY = Math.round(baseTop + pad)
    for (const token of lines[i].tokens) {
      if (token.space) continue
      if (drawBase) {
        ctx.font = fontString(weight, size, family)
        ctx.fillText(token.t, Math.round(token.x), baseY)
      }
      if (!token.r || !drawRuby) continue
      if (placement === 'after') {
        ctx.font = fontString(weight, furiganaSize, family)
        const rubyY = Math.round(baseTop + baseH - furiganaSize - pad)
        ctx.fillText(`（${token.r}）`, Math.round(token.x + token.baseW), rubyY)
      } else {
        ctx.font = fontString(weight, furiganaSize, family)
        const rubyX = token.x + (token.baseW - token.rw) / 2
        const rubyY = placement === 'above' ? lineTop : baseTop + baseH
        ctx.fillText(token.r, Math.round(rubyX), Math.round(rubyY))
      }
    }
  }
  ctx.restore()
}

/** An internal art-pixel screen that paints rectangles with palette ids and commits text masks. */
export class PixelScreen {
  constructor(w, h) {
    this.w = w
    this.h = h
    this.canvas = document.createElement('canvas')
    this.canvas.width = w
    this.canvas.height = h
    this.ctx = this.canvas.getContext('2d', { willReadFrequently: true })
    this.layers = []
  }

  rect(x, y, w, h, id, palette) {
    this.ctx.fillStyle = palette[id] ?? '#ff00ff'
    this.ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h))
  }

  frame(x, y, w, h, id, palette, thickness = 1) {
    const t = thickness
    this.rect(x, y, w, t, id, palette)
    this.rect(x, y + h - t, w, t, id, palette)
    this.rect(x, y, t, h, id, palette)
    this.rect(x + w - t, y, t, h, id, palette)
  }

  text(layout, x, y, colorId) {
    const offset = (ctx) => ctx.translate(Math.round(x), Math.round(y))
    this.layers.push({
      colorId,
      threshold: layout.size <= 10 ? 96 : SNAP_THRESHOLD,
      draw: (ctx) => {
        offset(ctx)
        drawLayout(ctx, layout, 'base')
      },
    })
    if (layout.hasRuby) {
      this.layers.push({
        colorId,
        threshold: layout.furiganaSize <= 5 ? 56 : RUBY_THRESHOLD,
        draw: (ctx) => {
          offset(ctx)
          drawLayout(ctx, layout, 'ruby')
        },
      })
    }
  }

  commit(palette, snap) {
    if (this.layers.length === 0) return
    const image = this.ctx.getImageData(0, 0, this.w, this.h)
    const data = image.data
    if (!this.mask) {
      this.mask = document.createElement('canvas')
      this.mask.width = this.w
      this.mask.height = this.h
      this.maskCtx = this.mask.getContext('2d', { willReadFrequently: true })
    }
    const mctx = this.maskCtx
    for (const layer of this.layers) {
      mctx.setTransform(1, 0, 0, 1, 0, 0)
      mctx.clearRect(0, 0, this.w, this.h)
      mctx.save()
      mctx.fillStyle = '#fff'
      mctx.textAlign = 'left'
      mctx.textBaseline = 'top'
      layer.draw(mctx)
      mctx.restore()
      const mask = mctx.getImageData(0, 0, this.w, this.h).data
      const [r, g, b] = hexToRgb(palette[layer.colorId] ?? '#ff00ff')
      for (let i = 0; i < mask.length; i += 4) {
        const alpha = mask[i + 3]
        if (alpha === 0) continue
        if (snap) {
          if (alpha < (layer.threshold ?? SNAP_THRESHOLD)) continue
          data[i] = r
          data[i + 1] = g
          data[i + 2] = b
          data[i + 3] = 255
        } else {
          const t = alpha / 255
          data[i] = Math.round(r * t + data[i] * (1 - t))
          data[i + 1] = Math.round(g * t + data[i + 1] * (1 - t))
          data[i + 2] = Math.round(b * t + data[i + 2] * (1 - t))
          data[i + 3] = 255
        }
      }
    }
    this.ctx.putImageData(image, 0, 0)
    this.layers = []
  }
}

/** Draw an internal canvas onto a display canvas at a whole-number scale, without smoothing. */
export const present = (internal, display, scale) => {
  display.width = internal.width * scale
  display.height = internal.height * scale
  display.style.width = `${internal.width * scale}px`
  display.style.height = `${internal.height * scale}px`
  display.style.imageRendering = 'pixelated'
  const ctx = display.getContext('2d')
  ctx.imageSmoothingEnabled = false
  ctx.clearRect(0, 0, display.width, display.height)
  ctx.drawImage(internal, 0, 0, display.width, display.height)
}

const richOpts = (role, script, maxWidth) => ({
  family: role.family,
  size: role.size,
  weight: role.weight,
  maxWidth,
  furiganaSize: script.furiganaSize,
  placement: script.placement,
})

const NINJA = [
  '.....OOOOOO.....',
  '....OGGGGGGO....',
  '...OGGGGGGGGO...',
  '...OGSSSSSSGO...',
  '...OSSSSSSSSO...',
  '...OSKSSSSKSO...',
  '...OSSSSSSSSO...',
  '...OSSssssSSO...',
  '....OSSSSSSO....',
  '.....OssssO.....',
  '...OOAAAAAAOO...',
  '..OAAaAAAAaAAO..',
  '..OAAAAAAAAAAO..',
  '..OAAWWWWWWAAO..',
  '..OAWAAAAAAWAO..',
  '..OAAWAAAAWAAO..',
  '..OAAWWWWWWAAO..',
  '..OAAAAAAAAAAO..',
  '..OAAAaAAAAaAO..',
  '...OAAAAAAAAO...',
  '...OAA....AAO...',
  '...OBB....BBO...',
  '..OBBBO..OBBBO..',
  '..OOOOO..OOOOO..',
]
const NINJA_LEGEND = {
  O: 'ink-0',
  G: 'ink-3',
  K: 'ink-1',
  S: 'skin-4',
  s: 'skin-3',
  A: 'violet-2',
  a: 'violet-3',
  W: 'ink-5',
  B: 'ink-1',
}

const CLOCK_ICON = [
  '..####..',
  '.#....#.',
  '#...#..#',
  '#...#..#',
  '#...##.#',
  '#......#',
  '.#....#.',
  '..####..',
]

const paintSprite = (screen, rows, legend, x, y, palette) => {
  rows.forEach((row, dy) => {
    ;[...row].forEach((ch, dx) => {
      const id = legend[ch]
      if (id) screen.rect(x + dx, y + dy, 1, 1, id, palette)
    })
  })
}

const paintIcon = (screen, rows, id, x, y, palette) => {
  rows.forEach((row, dy) => {
    ;[...row].forEach((ch, dx) => {
      if (ch === '#') screen.rect(x + dx, y + dy, 1, 1, id, palette)
    })
  })
}

const paintTree = (screen, x, y, palette) => {
  screen.rect(x + 9, y + 17, 5, 9, 'ink-1', palette)
  screen.rect(x + 9, y + 17, 1, 9, 'ink-0', palette)
  screen.rect(x + 13, y + 17, 1, 9, 'ink-0', palette)
  screen.rect(x, y + 3, 23, 16, 'green-1', palette)
  screen.rect(x + 3, y, 17, 22, 'green-1', palette)
  screen.rect(x + 2, y + 4, 19, 12, 'green-2', palette)
  screen.rect(x + 5, y + 2, 13, 4, 'green-2', palette)
  screen.rect(x + 4, y + 5, 6, 4, 'green-3', palette)
  screen.rect(x + 13, y + 9, 5, 3, 'green-2', palette)
  screen.rect(x + 6, y + 14, 11, 5, 'green-2', palette)
}

const paintBoard = (screen, layout, x, y, palette, style = {}) => {
  const width = Math.ceil(layout.width) + (style.padX ?? 14)
  const height = layout.height + (style.padY ?? 6)
  const fill = style.fill ?? 'ink-5'
  const border = style.border ?? 'ink-0'
  const accent = style.accent
  const textColor = style.text ?? 'ink-0'
  const bar = accent ? 3 : 0
  screen.rect(x - 1, y - 1, width + 2, height + 2, border, palette)
  screen.rect(x, y, width, height, fill, palette)
  if (accent) screen.rect(x + 1, y + 1, bar, height - 2, accent, palette)
  screen.text(layout, x + (style.padLeft ?? 5) + bar, y + (style.padTop ?? 3), textColor)
  return { x, y, width, height }
}

/** Paint the 480 × 270 game screen with all five roles. */
export const paintScene = ({ palette, roles, script, band, snap }) => {
  const W = 480
  const H = 270
  const screen = new PixelScreen(W, H)
  const level = script.level
  const rules = sceneScript(level)
  const optsFor = (role, maxWidth = Number.POSITIVE_INFINITY) => richOpts(role, script, maxWidth)

  const sign1Layout = layoutSingle('コーポさくら', optsFor(roles.sign))
  const sign2Segments = rules.kanaOnly
    ? [{ t: 'もえるゴミ' }]
    : rules.furigana
      ? [{ t: '燃', r: 'も' }, { t: 'えるゴミ' }]
      : [{ t: '燃えるゴミ' }]
  const sign2Layout = layoutRich(sign2Segments, optsFor(roles.sign))
  const nameSegments = rules.kanaOnly
    ? [{ t: 'たなかさん' }]
    : rules.furigana
      ? [{ t: '田中', r: 'たなか' }, { t: 'さん' }]
      : [{ t: '田中さん' }]
  const nameLayout = layoutRich(nameSegments, optsFor(roles.nameplate))
  const clockLayout = layoutSingle(BAND_TIMES[band] ?? '14:00', optsFor(roles.hud))
  const dialogueLayout = layoutRich(LINES[level] ?? LINES.n5, optsFor(roles.dialogue, 444))
  const menuItems = ['つづける', 'もちもの', 'やめる'].map((text) =>
    layoutSingle(text, optsFor(roles.ui)),
  )

  // Ground and paths.
  screen.rect(0, 0, W, H, 'green-3', palette)
  const patches = [
    [10, 168, 14, 3, 'green-4'],
    [24, 164, 5, 2, 'green-2'],
    [232, 24, 10, 2, 'green-4'],
    [356, 180, 14, 3, 'green-4'],
    [240, 188, 8, 2, 'green-2'],
    [394, 66, 10, 2, 'green-4'],
    [16, 76, 9, 2, 'green-2'],
    [260, 122, 9, 2, 'green-2'],
    [74, 158, 7, 2, 'green-4'],
    [456, 132, 8, 2, 'green-2'],
  ]
  for (const [x, y, w, h, id] of patches) screen.rect(x, y, w, h, id, palette)
  screen.rect(0, 172, W, 24, 'skin-4', palette)
  screen.rect(0, 172, W, 1, 'skin-3', palette)
  screen.rect(0, 195, W, 1, 'skin-3', palette)
  screen.rect(136, 150, 32, 22, 'skin-4', palette)
  screen.rect(135, 150, 1, 22, 'skin-3', palette)
  screen.rect(168, 150, 1, 22, 'skin-3', palette)
  for (const [x, y] of [
    [40, 180],
    [84, 188],
    [252, 178],
    [300, 190],
    [345, 181],
    [410, 187],
    [22, 190],
  ]) {
    screen.rect(x, y, 4, 2, 'ink-4', palette)
  }
  // Grass tufts and flowers.
  for (const [x, y] of [
    [18, 120],
    [46, 86],
    [252, 74],
    [270, 126],
    [342, 82],
    [462, 150],
    [458, 190],
    [228, 48],
  ]) {
    screen.rect(x, y, 1, 3, 'green-2', palette)
    screen.rect(x + 2, y + 1, 1, 2, 'green-2', palette)
    screen.rect(x + 1, y + 3, 2, 1, 'green-2', palette)
  }
  for (const [x, y, id] of [
    [30, 148, 'gold-4'],
    [256, 98, 'red-3'],
    [330, 142, 'gold-4'],
    [462, 174, 'teal-4'],
    [60, 120, 'red-3'],
  ]) {
    screen.rect(x, y, 2, 2, id, palette)
    screen.rect(x + 1, y + 2, 1, 2, 'green-2', palette)
  }

  // Trees and shrine torii in the background.
  paintTree(screen, 238, 30, palette)
  paintTree(screen, 402, 34, palette)
  paintTree(screen, 14, 126, palette)
  screen.rect(0, 148, 36, 4, 'green-2', palette)
  screen.rect(300, 44, 60, 6, 'red-2', palette)
  screen.rect(300, 44, 60, 2, 'red-3', palette)
  screen.rect(298, 42, 64, 2, 'red-2', palette)
  screen.rect(302, 50, 56, 1, 'ink-0', palette)
  screen.rect(310, 52, 6, 46, 'red-2', palette)
  screen.rect(344, 52, 6, 46, 'red-2', palette)
  screen.rect(310, 52, 1, 46, 'red-1', palette)
  screen.rect(344, 52, 1, 46, 'red-1', palette)
  screen.rect(306, 60, 48, 5, 'red-2', palette)
  screen.rect(306, 64, 48, 1, 'red-1', palette)
  screen.rect(326, 48, 8, 9, 'ink-0', palette)
  screen.rect(327, 49, 6, 7, 'gold-4', palette)
  screen.rect(329, 51, 2, 3, 'ink-0', palette)

  // Kōpo Sakura, the yellow apartment building.
  const bx = 76
  const by = 26
  const bw = 150
  const bh = 124
  screen.rect(bx + 3, by + bh, bw, 5, 'green-2', palette)
  screen.rect(bx, by, bw, 14, 'red-2', palette)
  screen.rect(bx, by, bw, 3, 'red-3', palette)
  screen.rect(bx, by + 11, bw, 3, 'red-1', palette)
  screen.frame(bx, by, bw, 14, 'ink-0', palette)
  screen.rect(bx, by + 14, bw, bh - 14, 'gold-4', palette)
  screen.rect(bx + bw - 10, by + 14, 10, bh - 14, 'gold-3', palette)
  screen.rect(bx + 1, by + 14, 2, bh - 15, 'gold-5', palette)
  screen.frame(bx, by, bw, bh, 'ink-0', palette)

  const lit = band === 'night' || band === 'evening'
  const glass = lit ? 'gold-4' : 'blue-4'
  const glint = lit ? 'gold-5' : 'blue-5'
  const drawWindow = (x, y, w, h) => {
    screen.rect(x - 1, y - 1, w + 2, h + 2, 'ink-0', palette)
    screen.rect(x, y, w, h, glass, palette)
    screen.rect(x + 2, y + 2, 2, h - 5, glint, palette)
    screen.rect(x + 5, y + 2, 1, 4, glint, palette)
    screen.rect(x - 1, y + h, w + 2, 1, 'ink-2', palette)
  }
  drawWindow(96, 46, 22, 16)
  drawWindow(140, 46, 22, 16)
  drawWindow(184, 46, 22, 16)

  const sign1W = Math.ceil(sign1Layout.width) + 14
  const sign1H = sign1Layout.height + 6
  const sign1X = bx + Math.round((bw - sign1W) / 2)
  const sign1Y = 68
  paintBoard(screen, sign1Layout, sign1X, sign1Y, palette, {
    accent: 'red-2',
    padLeft: 6,
  })

  const lowerY = sign1Y + sign1H + 6
  drawWindow(88, lowerY, 20, 14)
  drawWindow(192, lowerY, 20, 14)
  const doorX = bx + Math.round(bw / 2) - 13
  const doorY = by + bh - 34
  screen.rect(doorX - 1, doorY - 1, 28, 35, 'ink-0', palette)
  screen.rect(doorX, doorY, 26, 34, 'ink-1', palette)
  screen.rect(doorX + 3, doorY + 3, 20, 12, 'ink-2', palette)
  screen.rect(doorX + 3, doorY + 19, 20, 12, 'ink-2', palette)
  screen.rect(doorX + 20, doorY + 18, 3, 3, 'gold-4', palette)
  screen.rect(doorX - 3, by + bh - 3, 32, 3, 'skin-4', palette)

  // Nameplate and NPC: Tanaka-san.
  const npcX = 288
  const npcY = 148
  screen.rect(npcX + 1, npcY + 23, 14, 2, 'green-2', palette)
  paintSprite(screen, NINJA, NINJA_LEGEND, npcX, npcY, palette)
  const nameW = Math.ceil(nameLayout.width) + 10
  const nameH = nameLayout.height + 4
  const nameX = npcX + 8 - Math.round(nameW / 2)
  const nameY = npcY - nameH - 5
  paintBoard(screen, nameLayout, nameX, nameY, palette, {
    fill: 'gold-4',
    accent: null,
    padLeft: 4,
    padTop: 2,
  })

  // Garbage collection point.
  const s2W = Math.ceil(sign2Layout.width) + 14
  const s2H = sign2Layout.height + 6
  const s2X = W - 8 - s2W
  const s2Y = 104
  paintBoard(screen, sign2Layout, s2X, s2Y, palette, {
    accent: 'green-2',
    padLeft: 6,
  })
  const cageY = s2Y + s2H + 2
  screen.rect(s2X - 1, cageY - 1, s2W + 2, 34, 'ink-0', palette)
  screen.rect(s2X, cageY, s2W, 32, 'green-2', palette)
  for (let gx = s2X + 8; gx < s2X + s2W - 2; gx += 8) {
    screen.rect(gx, cageY + 1, 1, 30, 'green-1', palette)
  }
  screen.rect(s2X + 1, cageY + 16, s2W - 2, 1, 'green-1', palette)
  const bag = (x, y) => {
    screen.rect(x + 1, y, 8, 10, 'skin-4', palette)
    screen.rect(x, y + 2, 10, 7, 'skin-4', palette)
    screen.rect(x + 1, y + 1, 2, 2, 'skin-3', palette)
    screen.rect(x + 7, y + 7, 2, 2, 'skin-3', palette)
    screen.rect(x + 3, y - 1, 4, 2, 'ink-2', palette)
  }
  bag(s2X + 6, cageY + 17)
  bag(s2X + 22, cageY + 20)
  bag(s2X + Math.max(38, s2W - 20), cageY + 18)

  // UI pause menu, top left.
  const uiLineH = menuItems[0].lineHeight
  const uiW = Math.ceil(Math.max(...menuItems.map((item) => item.width))) + 22
  const uiH = menuItems.length * uiLineH + 8
  screen.rect(7, 7, uiW + 2, uiH + 2, 'ink-0', palette)
  screen.rect(8, 8, uiW, uiH, 'ink-5', palette)
  screen.frame(10, 10, uiW - 4, uiH - 4, 'ink-2', palette)
  menuItems.forEach((item, index) => {
    const iy = 12 + index * uiLineH
    if (index === 0) screen.rect(11, iy - 1, uiW - 6, uiLineH + 1, 'red-4', palette)
    if (index === 0) screen.rect(13, iy + 3, 3, 3, 'red-2', palette)
    screen.text(item, 20, iy, 'ink-0')
  })

  // HUD clock, top right.
  const clockW = Math.ceil(clockLayout.width) + 22
  const clockH = Math.max(18, clockLayout.height + 6)
  const clockX = W - 8 - clockW
  const clockY = 8
  screen.rect(clockX - 1, clockY - 1, clockW + 2, clockH + 2, 'ink-0', palette)
  screen.rect(clockX, clockY, clockW, clockH, 'ink-0', palette)
  screen.rect(clockX + 1, clockY + 1, clockW - 2, 1, 'ink-2', palette)
  paintIcon(
    screen,
    CLOCK_ICON,
    'gold-4',
    clockX + 4,
    clockY + Math.floor((clockH - 8) / 2),
    palette,
  )
  screen.text(
    clockLayout,
    clockX + 15,
    clockY + Math.floor((clockH - clockLayout.height) / 2),
    'gold-4',
  )

  // Dialogue box with the Level's script line and speaker tab.
  const boxX = 8
  const boxW = W - 16
  const boxH = Math.max(48, dialogueLayout.height + 18)
  const boxY = H - 8 - boxH
  screen.rect(boxX - 2, boxY - 2, boxW + 4, boxH + 4, 'ink-0', palette)
  screen.rect(boxX, boxY, boxW, boxH, 'ink-5', palette)
  screen.frame(boxX + 3, boxY + 3, boxW - 6, boxH - 6, 'ink-2', palette)
  screen.text(
    dialogueLayout,
    boxX + 12,
    boxY + Math.max(8, Math.round((boxH - dialogueLayout.height) / 2)),
    'ink-0',
  )
  const arrowX = boxX + boxW - 15
  const arrowY = boxY + boxH - 11
  screen.rect(arrowX, arrowY, 5, 1, 'red-2', palette)
  screen.rect(arrowX + 1, arrowY + 1, 3, 1, 'red-2', palette)
  screen.rect(arrowX + 2, arrowY + 2, 1, 1, 'red-2', palette)

  const tabH = nameLayout.height + 6
  const tabX = boxX + 8
  const tabY = boxY - tabH + 2
  paintBoard(screen, nameLayout, tabX, tabY, palette, {
    fill: 'gold-4',
    padLeft: 6,
    padTop: 3,
    accent: null,
  })

  screen.commit(palette, snap)
  return screen.canvas
}

/** Paint a comparison card for one font: 208 × 136 art pixels, shown at 2×. */
export const paintFontCard = (font, palette, snap) => {
  const W = 208
  const H = 136
  const screen = new PixelScreen(W, H)
  const weight = font.weights.includes(400) ? 400 : font.weights[0]
  const opts = (size, maxWidth = Number.POSITIVE_INFINITY) => ({
    family: font.family,
    size,
    weight,
    maxWidth,
    furiganaSize: 5,
    placement: 'above',
  })

  screen.rect(0, 0, W, H, 'green-3', palette)
  screen.rect(0, H - 18, W, 18, 'green-2', palette)
  screen.rect(24, H - 18, 56, 4, 'green-3', palette)
  screen.rect(150, 0, 58, 10, 'green-2', palette)

  if (font.kind === 'latin-pixel') {
    const clock = layoutSingle('14:00', opts(font.sample.clock))
    const deadline = layoutSingle('16:00', opts(font.sample.clock))
    const room = layoutSingle('203', opts(font.sample.number))
    const time = layoutSingle('07:30', opts(font.sample.clock))

    const place = (layout, x, y, style) => {
      const width = Math.ceil(layout.width) + 12
      const height = layout.height + 8
      screen.rect(x - 1, y - 1, width + 2, height + 2, 'ink-0', palette)
      screen.rect(x, y, width, height, style.fill, palette)
      if (style.accent) screen.rect(x + 1, y + 1, 3, height - 2, style.accent, palette)
      screen.text(layout, x + 6 + (style.accent ? 3 : 0), y + 4, style.text)
      return { width, height }
    }
    const topY = 24
    place(clock, 8, topY, { fill: 'ink-0', text: 'gold-4' })
    const deadlineW = Math.ceil(deadline.width) + 12
    place(deadline, W - 8 - deadlineW, topY, { fill: 'gold-4', text: 'ink-0' })

    const bottomH = Math.max(room.height, time.height) + 8
    const bottomY = H - 24 - bottomH
    place(room, 8, bottomY, { fill: 'ink-5', text: 'ink-0', accent: 'red-2' })
    const timeW = Math.ceil(time.width) + 12
    place(time, W - 8 - timeW, bottomY, { fill: 'ink-0', text: 'teal-4' })

    screen.commit(palette, snap)
    return screen.canvas
  }

  const s = font.sample
  const margin = 6
  const innerBubble = W - margin * 2 - 12
  const dialogue = layoutRich(
    [{ t: 'コーポさくら？ ああ、神社の後ろの 黄色い たてものですよ。' }],
    opts(s.dialogue, innerBubble),
  )
  const sign1 = layoutSingle('コーポさくら', opts(s.sign))
  const sign2 = layoutSingle('燃えるゴミ', opts(s.sign))
  const name = layoutSingle('田中さん', opts(s.nameplate))
  const clock = layoutSingle('14:00', opts(s.clock))

  const topH = Math.max(sign1.height + 6, clock.height + 6)
  const bubbleW = W - margin * 2
  const bubbleH = dialogue.height + 8
  const bottomH = Math.max(name.height + 4, sign2.height + 6)
  const totalH = topH + 4 + bubbleH + 4 + bottomH
  const startY = Math.max(5, Math.floor((H - totalH) / 2))

  paintBoard(screen, sign1, margin, startY, palette, {
    fill: 'gold-4',
    accent: null,
    padLeft: 5,
    padTop: 3,
  })
  const clockW = Math.ceil(clock.width) + 12
  const clockX = W - margin - clockW
  screen.rect(clockX - 1, startY - 1, clockW + 2, clock.height + 8, 'ink-0', palette)
  screen.rect(clockX, startY, clockW, clock.height + 6, 'ink-0', palette)
  screen.rect(clockX + 1, startY + 1, clockW - 2, 1, 'ink-2', palette)
  screen.text(clock, clockX + 6, startY + 3, 'gold-4')

  const bubbleY = startY + topH + 4
  screen.rect(margin - 1, bubbleY - 1, bubbleW + 2, bubbleH + 2, 'ink-0', palette)
  screen.rect(margin, bubbleY, bubbleW, bubbleH, 'ink-5', palette)
  screen.frame(margin + 2, bubbleY + 2, bubbleW - 4, bubbleH - 4, 'ink-2', palette)
  screen.text(dialogue, margin + 6, bubbleY + 4, 'ink-0')

  const bottomY = bubbleY + bubbleH + 4
  paintBoard(screen, name, margin, bottomY, palette, {
    fill: 'gold-4',
    accent: null,
    padLeft: 5,
    padTop: 2,
  })
  const s2W = Math.ceil(sign2.width) + 14
  const s2X = W - margin - s2W
  paintBoard(screen, sign2, s2X, bottomY, palette, {
    accent: 'green-2',
    padLeft: 6,
    padTop: 3,
  })

  screen.commit(palette, snap)
  return screen.canvas
}
