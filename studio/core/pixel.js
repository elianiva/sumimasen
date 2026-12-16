// Pixel helpers shared by every section. Art is a list of strings, one character per pixel, and a
// legend from character to palette id. '.' and ' ' are transparent.

import { bandColors } from './palette.js'

/** A canvas of `w` × `h` art pixels, shown at a whole-number `scale` with square pixels. */
export const pixelCanvas = (w, h, scale = 4) => {
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  canvas.style.width = `${w * scale}px`
  canvas.style.height = `${h * scale}px`
  canvas.style.imageRendering = 'pixelated'
  return canvas
}

/** Paint `rows` at (x, y). `palette` defaults to the current time band's colours. */
export const paintGrid = (ctx, rows, legend, { x = 0, y = 0, palette = bandColors() } = {}) => {
  rows.forEach((row, dy) => {
    ;[...row].forEach((ch, dx) => {
      const id = legend[ch]
      if (!id) return
      ctx.fillStyle = palette[id] ?? id
      ctx.fillRect(x + dx, y + dy, 1, 1)
    })
  })
}

/** Fill a rectangle with a palette id. */
export const paintRect = (ctx, x, y, w, h, id, palette = bandColors()) => {
  ctx.fillStyle = palette[id] ?? id
  ctx.fillRect(x, y, w, h)
}

/** Create an element with attributes and children: `h('button', { class: 'chip' }, 'Day')`. */
export const h = (tag, attrs = {}, ...children) => {
  const el = document.createElement(tag)
  for (const [k, v] of Object.entries(attrs)) {
    if (k.startsWith('on') && typeof v === 'function') el.addEventListener(k.slice(2), v)
    else if (v === true) el.setAttribute(k, '')
    else if (v !== false && v != null) el.setAttribute(k, v)
  }
  el.append(...children.flat().filter((c) => c != null && c !== false))
  return el
}
