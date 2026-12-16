// Pixel-painting helpers: palette-id fills, pixel masks with pixel-perfect rounded or chamfered
// corners, one generic frame painter (fill, texture, border, shadow), and ruby-aware text layout.
// Everything takes a palette from bandColors() so band swaps and palette edits repaint the art.

export const shiftId = (id, delta) => {
  if (typeof id !== 'string') return id
  const cut = id.lastIndexOf('-')
  if (cut < 0) return id
  const ramp = id.slice(0, cut)
  const step = Number(id.slice(cut + 1))
  if (!Number.isFinite(step)) return id
  return `${ramp}-${Math.max(0, Math.min(5, step + delta))}`
}

export const luminance = (hex) => {
  const n = Number.parseInt(String(hex).slice(1), 16)
  return (((n >> 16) & 255) * 0.2126 + ((n >> 8) & 255) * 0.7152 + (n & 255) * 0.0722) / 255
}

export const isLight = (hex) => luminance(hex) > 0.55

/** The reading colour (`ink-0` or `ink-5`) that contrasts most with `bgId`. */
export const contrastId = (pal, bgId) => {
  const bg = luminance(pal[bgId] ?? '#888888')
  const dark = luminance(pal['ink-0'] ?? '#000000')
  const light = luminance(pal['ink-5'] ?? '#ffffff')
  return Math.abs(bg - dark) >= Math.abs(bg - light) ? 'ink-0' : 'ink-5'
}

export const hash2 = (x, y, seed = 0) => {
  let h =
    Math.imul((x | 0) + 374761393, 668265263) ^
    Math.imul((y | 0) + 1274126177, 2246822519) ^
    Math.imul((seed | 0) + 1, 3266489917)
  h = Math.imul(h ^ (h >>> 13), 1274126177)
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296
}

/** Fill a rectangle with a palette id. */
export const rect = (ctx, x, y, w, h, id, pal, alpha = 1) => {
  if (w <= 0 || h <= 0) return
  ctx.globalAlpha = alpha
  ctx.fillStyle = pal[id] ?? '#ff00ff'
  ctx.fillRect(x, y, w, h)
  ctx.globalAlpha = 1
}

/** Paint a list of string rows using a legend from character to palette id. */
export const paintSprite = (ctx, rows, legend, pal, x, y, clip = null) => {
  for (let dy = 0; dy < rows.length; dy++) {
    const row = rows[dy]
    for (let dx = 0; dx < row.length; dx++) {
      const id = legend[row[dx]]
      if (!id) continue
      if (clip && !clip(dx, dy)) continue
      ctx.fillStyle = pal[id] ?? '#ff00ff'
      ctx.fillRect(x + dx, y + dy, 1, 1)
    }
  }
}

// -- Pixel masks ---------------------------------------------------------------

export const createMask = (w, h) => ({
  w,
  h,
  data: new Uint8Array(w * h),
})

export const maskGet = (mask, x, y) =>
  x >= 0 && y >= 0 && x < mask.w && y < mask.h && mask.data[y * mask.w + x] === 1

export const maskSet = (mask, x, y) => {
  if (x >= 0 && y >= 0 && x < mask.w && y < mask.h) mask.data[y * mask.w + x] = 1
}

const cornerInset = (y, h, r, kind) => {
  const d = Math.min(y, h - 1 - y)
  if (d >= r) return 0
  if (kind === 'chamfer') return r - d
  if (r === 1) return 1
  const dy = r - 0.5 - d
  return Math.max(0, Math.round(r - Math.sqrt(Math.max(0, r * r - dy * dy))))
}

/** A pixel-rounded or chamfered rectangle mask. */
export const roundedMask = (w, h, radius, kind = 'round') => {
  const mask = createMask(w, h)
  const r = Math.max(0, Math.min(Math.round(radius), Math.floor(Math.min(w, h) / 2)))
  for (let y = 0; y < h; y++) {
    const inset = r > 0 ? cornerInset(y, h, r, kind) : 0
    for (let x = inset; x < w - inset; x++) maskSet(mask, x, y)
  }
  return mask
}

/** A frame mask of `w` x `frameH` plus an optional downward speech tail. */
export const frameMask = (w, frameH, radius, kind, tail = null) => {
  const tailH = tail ? Math.max(1, Math.round(tail.height)) : 0
  const mask = createMask(w, frameH + tailH)
  const maxRadius = Math.max(0, Math.floor(Math.min(w, frameH) / 3))
  const safeRadius = Math.max(0, Math.min(Math.round(radius), maxRadius))
  const frame = roundedMask(w, frameH, safeRadius, kind)
  for (let i = 0; i < frame.data.length; i++) if (frame.data[i]) mask.data[i] = 1
  if (tail) {
    const cx = Math.round(tail.x)
    const baseW = Math.max(2, Math.round(tail.width))
    for (let dy = 0; dy < tailH; dy++) {
      const t = (dy + 0.6) / (tailH + 0.4)
      const half = Math.max(1, Math.round((baseW / 2) * (1 - t)))
      for (let px = cx - half; px < cx + half; px++) maskSet(mask, px, frameH + dy)
    }
  }
  return mask
}

/** Chebyshev distance from every mask pixel to the nearest outside pixel (BFS on a padded grid). */
export const distanceMap = (mask) => {
  const { w, h } = mask
  const W = w + 2
  const H = h + 2
  const dist = new Uint16Array(W * H).fill(0xffff)
  const queue = new Int32Array(W * H)
  let head = 0
  let tail = 0
  for (let py = 0; py < H; py++) {
    for (let px = 0; px < W; px++) {
      const inside =
        px > 0 && py > 0 && px <= w && py <= h && mask.data[(py - 1) * w + (px - 1)] === 1
      if (!inside) {
        dist[py * W + px] = 0
        queue[tail++] = py * W + px
      }
    }
  }
  while (head < tail) {
    const idx = queue[head++]
    const px = idx % W
    const py = (idx / W) | 0
    const d = dist[idx] + 1
    for (let oy = -1; oy <= 1; oy++) {
      for (let ox = -1; ox <= 1; ox++) {
        if (ox === 0 && oy === 0) continue
        const nx = px + ox
        const ny = py + oy
        if (nx < 0 || ny < 0 || nx >= W || ny >= H) continue
        const ni = ny * W + nx
        if (dist[ni] > d) {
          dist[ni] = d
          queue[tail++] = ni
        }
      }
    }
  }
  const out = new Uint8Array(w * h)
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const v = dist[(y + 1) * W + (x + 1)]
      out[y * w + x] = Math.min(255, v)
    }
  }
  return out
}

const paintMaskRuns = (ctx, mask, ox, oy, test, id, pal, alpha = 1) => {
  if (alpha <= 0) return
  ctx.globalAlpha = alpha
  ctx.fillStyle = pal[id] ?? '#ff00ff'
  const { w, h, data } = mask
  for (let y = 0; y < h; y++) {
    let start = -1
    for (let x = 0; x <= w; x++) {
      const ok = x < w && data[y * w + x] === 1 && test(x, y)
      if (ok && start < 0) start = x
      if (!ok && start >= 0) {
        ctx.fillRect(ox + start, oy + y, x - start, 1)
        start = -1
      }
    }
  }
  ctx.globalAlpha = 1
}

/**
 * Paint a themed frame from a mask: shadow, translucent or opaque fill, the style's texture
 * (soft edge, washi grain, chunky two-tone bevel, glass rim), then the border.
 */
export const paintFrame = (ctx, x, y, w, frameH, theme, pal, opts = {}) => {
  const corner = opts.corner ?? theme.corner
  const cornerKind = opts.cornerKind ?? theme.cornerKind
  const shadow = opts.shadow ?? theme.shadow
  const shadowAlpha = opts.shadowAlpha ?? theme.shadowAlpha
  const borderWidth = opts.borderWidth ?? theme.borderWidth
  const texture = opts.texture ?? theme.texture
  const fillAlpha = opts.fillAlpha ?? theme.fillAlpha
  const borderId = opts.border ?? theme.border
  const fillId = opts.fill ?? theme.fill
  const shadowId = opts.shadowColor ?? theme.shadowColor
  const seed = opts.seed ?? 1
  const mask = opts.mask ?? frameMask(w, frameH, corner, cornerKind, opts.tail ?? null)
  const dist = opts.dist ?? distanceMap(mask)
  const mw = mask.w
  const isInside = (px, py) =>
    px >= 0 && py >= 0 && px < mask.w && py < mask.h && mask.data[py * mw + px] === 1
  const isBorder = (px, py) => isInside(px, py) && dist[py * mw + px] <= borderWidth
  const isInterior = (px, py) => isInside(px, py) && dist[py * mw + px] > borderWidth

  if (shadow > 0) {
    paintMaskRuns(ctx, mask, x + shadow, y + shadow, () => true, shadowId, pal, shadowAlpha)
  }

  paintMaskRuns(ctx, mask, x, y, () => true, fillId, pal, fillAlpha)

  if (texture === 'washi') {
    const grain = shiftId(fillId, -1)
    const fiber = shiftId(fillId, -2)
    paintMaskRuns(
      ctx,
      mask,
      x,
      y,
      (px, py) => isInterior(px, py) && hash2(px, py, seed) < 0.045,
      grain,
      pal,
      0.5,
    )
    for (let fy = 1; fy < mask.h - 1; fy++) {
      if (hash2(0, fy, seed + 13) < 0.16) {
        const start = Math.floor(hash2(1, fy, seed + 29) * mask.w)
        const len = 4 + Math.floor(hash2(2, fy, seed + 41) * 10)
        paintMaskRuns(
          ctx,
          mask,
          x,
          y,
          (px, py) => py === fy && px >= start && px < start + len && isInterior(px, py),
          fiber,
          pal,
          0.35,
        )
      }
    }
  } else if (texture === 'retro') {
    const light = shiftId(fillId, 2)
    const dark = shiftId(fillId, -2)
    const band = 2
    const nearTopLeft = (px, py) => {
      for (let d = 1; d <= band; d++) {
        if (isBorder(px - d, py) || isBorder(px, py - d)) return true
      }
      return false
    }
    const nearBottomRight = (px, py) => {
      for (let d = 1; d <= band; d++) {
        if (isBorder(px + d, py) || isBorder(px, py + d)) return true
      }
      return false
    }
    paintMaskRuns(
      ctx,
      mask,
      x,
      y,
      (px, py) => isInterior(px, py) && nearTopLeft(px, py),
      light,
      pal,
      1,
    )
    paintMaskRuns(
      ctx,
      mask,
      x,
      y,
      (px, py) => isInterior(px, py) && !nearTopLeft(px, py) && nearBottomRight(px, py),
      dark,
      pal,
      1,
    )
  } else if (texture === 'glass') {
    const rim = shiftId(fillId, 2)
    paintMaskRuns(
      ctx,
      mask,
      x,
      y,
      (px, py) =>
        isInterior(px, py) && dist[py * mw + px] <= borderWidth + 1 && isBorder(px, py - 1),
      rim,
      pal,
      0.55,
    )
    paintMaskRuns(
      ctx,
      mask,
      x,
      y,
      (px, py) =>
        isInterior(px, py) && dist[py * mw + px] <= borderWidth + 1 && isBorder(px - 1, py),
      rim,
      pal,
      0.3,
    )
  } else if (texture === 'soft') {
    const light = shiftId(fillId, 1)
    const dark = shiftId(fillId, -1)
    if (light !== fillId) {
      paintMaskRuns(
        ctx,
        mask,
        x,
        y,
        (px, py) => isInterior(px, py) && (isBorder(px, py - 1) || isBorder(px - 1, py)),
        light,
        pal,
        0.4,
      )
    }
    if (dark !== fillId) {
      paintMaskRuns(
        ctx,
        mask,
        x,
        y,
        (px, py) => isInterior(px, py) && (isBorder(px, py + 1) || isBorder(px + 1, py)),
        dark,
        pal,
        0.35,
      )
    }
  }

  if (borderWidth > 0) {
    paintMaskRuns(ctx, mask, x, y, (px, py) => dist[py * mw + px] <= borderWidth, borderId, pal, 1)
  }
  return { mask, dist, w: mask.w, h: mask.h, borderWidth, shadow }
}

// -- Text layout ---------------------------------------------------------------

let measureCanvas = null

export const measureCtx = () => {
  if (!measureCanvas) {
    measureCanvas = document.createElement('canvas')
    measureCanvas.width = 8
    measureCanvas.height = 8
  }
  return measureCanvas.getContext('2d')
}

export const fontCss = (role) => `${role.weight} ${role.size}px ${role.family}`

export const rubySize = (role) => Math.max(5, Math.round(role.size * 0.6))

export const rubyFontCss = (role) => `${role.weight} ${rubySize(role)}px ${role.family}`

export const lineHeight = (role, hasRuby) =>
  Math.ceil(role.size * 1.18) + (hasRuby ? rubySize(role) + 2 : 0)

/** Measure one line of rich text (strings or `{ t, r }` ruby tokens). */
export const measureRichLine = (ctx, role, line) => {
  ctx.font = fontCss(role)
  const items = line.map((entry) => {
    const token = typeof entry === 'string' ? { t: entry } : entry
    const baseW = ctx.measureText(token.t).width
    return { t: token.t, r: token.r, baseW, rubyW: 0 }
  })
  const hasRuby = items.some((item) => item.r)
  if (hasRuby) {
    ctx.font = rubyFontCss(role)
    for (const item of items) {
      if (item.r) item.rubyW = ctx.measureText(item.r).width
    }
  }
  let width = 0
  for (const item of items) {
    item.gap = item.r ? 1 : 0
    item.w = Math.max(item.baseW, item.rubyW) + item.gap
    width += item.w
  }
  return { items, width, hasRuby, height: lineHeight(role, hasRuby) }
}

export const measureRichLines = (ctx, role, lines) => {
  const lineLayouts = lines.map((line) => measureRichLine(ctx, role, line))
  return {
    role,
    lineLayouts,
    width: Math.ceil(Math.max(0, ...lineLayouts.map((line) => line.width))),
    height: lineLayouts.reduce((sum, line) => sum + line.height, 0),
  }
}

export const drawRichLine = (ctx, role, layout, x, y, colorHex, align = 'left', boxWidth = 0) => {
  let cx = x
  if (align === 'center') cx = x + Math.round((boxWidth - layout.width) / 2)
  else if (align === 'right') cx = x + Math.round(boxWidth - layout.width)
  const rubyH = layout.hasRuby ? rubySize(role) + 1 : 0
  const baseTop = y + rubyH
  ctx.textBaseline = 'top'
  ctx.textAlign = 'left'
  ctx.fillStyle = colorHex
  for (const item of layout.items) {
    if (item.r) {
      ctx.font = rubyFontCss(role)
      const rx = cx + Math.round((item.w - item.rubyW) / 2)
      ctx.fillText(item.r, rx, y)
    }
    ctx.font = fontCss(role)
    const bx = cx + Math.round((item.w - item.baseW) / 2)
    ctx.fillText(item.t, bx, baseTop)
    cx += item.w
  }
}

export const drawRichLines = (
  ctx,
  layout,
  x,
  y,
  colorHex,
  { align = 'left', width = layout.width } = {},
) => {
  let cy = y
  for (const line of layout.lineLayouts) {
    drawRichLine(ctx, layout.role, line, x, cy, colorHex, align, width)
    cy += line.height
  }
  return cy - y
}

/** Fit an art-pixel canvas at the largest whole-number scale that fits a box. */
export const fitScale = (w, h, maxW = 400, maxH = 400) => {
  const s = Math.min(Math.floor(maxW / Math.max(1, w)), Math.floor(maxH / Math.max(1, h)))
  return Math.max(1, Math.min(6, s))
}
