// Portrait exploration for Phone calls and dialogue: off (sprite only), a hand-authored 32×32
// dialogue bust, or a 48×48 three-times close-up of the sprite head.

import { bandColors } from '../../core/palette.js'
import { composeSprite } from './sprites.js'
import { drawBust } from './bust.js'

export const PORTRAIT_SPEC = {
  off: { w: 16, h: 24, scale: 6 },
  bust: { w: 32, h: 32, scale: 6 },
  closeup: { w: 48, h: 48, scale: 4 },
}

function scaleGrid(ctx, grid, scale, palette = bandColors()) {
  for (let y = 0; y < grid.length; y++) {
    for (let x = 0; x < grid[y].length; x++) {
      const id = grid[y][x]
      if (!id) continue
      ctx.fillStyle = palette[id] ?? '#ff00ff'
      ctx.fillRect(x * scale, y * scale, scale, scale)
    }
  }
}

export function drawPortrait(ctx, char, dir, opts, mode, palette = bandColors(), talkOpen = false) {
  const spec = PORTRAIT_SPEC[mode] ?? PORTRAIT_SPEC.bust
  ctx.clearRect(0, 0, ctx.canvas?.width ?? spec.w, ctx.canvas?.height ?? spec.h)
  if (mode === 'off') {
    const grid = composeSprite(char, 'down', { ...opts, anim: 'idle', frame: 0 })
    scaleGrid(ctx, grid, 1, palette)
    return
  }
  if (mode === 'closeup') {
    const grid = composeSprite(char, 'down', { ...opts, anim: 'talk', frame: talkOpen ? 1 : 0 })
    const crop = grid.slice(0, 16).map((row) => row.slice(0, 16))
    scaleGrid(ctx, crop, 3, palette)
    return
  }
  drawBust(ctx, char, opts, palette, talkOpen)
}
