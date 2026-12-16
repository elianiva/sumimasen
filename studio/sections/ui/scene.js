// The mock 480 x 270 town screen: a simple town corner with a stone approach, torii, trees,
// pond, signpost, player, listener NPC and a second NPC with an Emote. The UI layers are
// composed on top using the shared theme.

import { createMask, distanceMap, hash2, maskSet, paintSprite, rect } from './paint.js'
import { EMOTES, KENTA, PLAYER, TANAKA } from './sprites.js'
import {
  bagLayout,
  bubbleLayout,
  clockLayout,
  drawBag,
  drawBubble,
  drawClock,
  drawEmote,
  drawMenu,
  drawNameplate,
  drawSign,
  menuLayout,
  nameplateLayout,
  signLayout,
  NPC_LINES,
  PLAYER_LINES,
} from './elements.js'

export const SCREEN_W = 480
export const SCREEN_H = 270

const PAVED = [
  { x: 232, y: 78, w: 80, h: 66 }, // shrine approach
  { x: 164, y: 132, w: 184, h: 116 }, // plaza
  { x: 0, y: 196, w: SCREEN_W, h: 36 }, // street
]

const POND = { x: 420, y: 168, rx: 36, ry: 20 }

const SPRITE = {
  player: { x: 196, y: 164 },
  npc: { x: 288, y: 150 },
  kenta: { x: 104, y: 176 },
}

const inRect = (x, y, r) => x >= r.x && x < r.x + r.w && y >= r.y && y < r.y + r.h

const inPaved = (x, y) => {
  for (const r of PAVED) if (inRect(x, y, r)) return true
  return false
}

const inPond = (x, y) => {
  const dx = (x - POND.x) / POND.rx
  const dy = (y - POND.y) / POND.ry
  return dx * dx + dy * dy <= 1.08
}

const fillEllipse = (ctx, cx, cy, rx, ry, id, pal, alpha = 1) => {
  ctx.globalAlpha = alpha
  ctx.fillStyle = pal[id] ?? '#ff00ff'
  for (let dy = -Math.floor(ry); dy <= Math.floor(ry); dy++) {
    const half = Math.floor(rx * Math.sqrt(Math.max(0, 1 - (dy * dy) / (ry * ry))))
    if (half > 0) ctx.fillRect(cx - half, cy + dy, half * 2 + 1, 1)
  }
  ctx.globalAlpha = 1
}

// -- Background ----------------------------------------------------------------

const drawGrass = (ctx, pal) => {
  rect(ctx, 0, 0, SCREEN_W, SCREEN_H, 'green-3', pal)
  for (let ty = 0; ty < SCREEN_H; ty += 16) {
    for (let tx = 0; tx < SCREEN_W; tx += 16) {
      const seed = tx * 13 + ty * 7
      if (hash2(tx, ty, 3) < 0.28) {
        // A small lighter patch, dithered on the pixel grid.
        const px = tx + Math.floor(hash2(tx, ty, 5) * 8) + 2
        const py = ty + Math.floor(hash2(tx, ty, 9) * 8) + 2
        for (let y = 0; y < 4; y++) {
          for (let x = 0; x < 6; x++) {
            if ((x + y) % 2 === 0) rect(ctx, px + x, py + y, 1, 1, 'green-4', pal)
          }
        }
      }
      for (let i = 0; i < 3; i++) {
        const px = tx + Math.floor(hash2(tx + i, ty, seed + 11) * 16)
        const py = ty + Math.floor(hash2(tx, ty + i, seed + 23) * 16)
        if (i === 0) {
          rect(ctx, px, py, 1, 2, 'green-2', pal)
          rect(ctx, px + 1, py, 1, 1, 'green-4', pal)
          rect(ctx, px - 1, py + 1, 1, 1, 'green-2', pal)
        } else {
          rect(ctx, px, py, 1, 1, i === 1 ? 'green-2' : 'green-4', pal)
        }
      }
    }
  }
}

const drawPond = (ctx, pal) => {
  fillEllipse(ctx, POND.x, POND.y, POND.rx + 2, POND.ry + 2, 'ink-3', pal)
  fillEllipse(ctx, POND.x, POND.y, POND.rx, POND.ry, 'ink-4', pal)
  fillEllipse(ctx, POND.x, POND.y, POND.rx - 3, POND.ry - 3, 'teal-2', pal)
  fillEllipse(ctx, POND.x, POND.y - 2, POND.rx - 8, POND.ry - 6, 'teal-3', pal)
  rect(ctx, POND.x - 18, POND.y - 6, 10, 1, 'teal-4', pal)
  rect(ctx, POND.x + 4, POND.y + 2, 12, 1, 'teal-4', pal)
  rect(ctx, POND.x - 8, POND.y + 7, 8, 1, 'teal-4', pal)
  rect(ctx, POND.x - 20, POND.y + 12, 12, 1, 'teal-1', pal)
  rect(ctx, POND.x + 8, POND.y - 10, 9, 1, 'teal-1', pal)
  // Lily pads.
  fillEllipse(ctx, POND.x - 14, POND.y - 2, 5, 3, 'green-3', pal)
  rect(ctx, POND.x - 14, POND.y - 2, 2, 1, 'green-4', pal)
  fillEllipse(ctx, POND.x + 12, POND.y + 6, 5, 3, 'green-3', pal)
  rect(ctx, POND.x + 12, POND.y + 5, 1, 1, 'red-3', pal)
  rect(ctx, POND.x + 13, POND.y + 5, 1, 1, 'ink-5', pal)
  rect(ctx, POND.x + 12, POND.y + 6, 1, 1, 'ink-5', pal)
}

const drawPaved = (ctx, pal) => {
  for (const area of PAVED) {
    for (let y = area.y; y < area.y + area.h; y++) {
      let runStart = -1
      for (let x = 0; x <= SCREEN_W; x++) {
        const inside =
          x < SCREEN_W && x >= area.x && x < area.x + area.w && inPaved(x, y) && !inPond(x, y)
        if (inside && runStart < 0) runStart = x
        if (!inside && runStart >= 0) {
          rect(ctx, runStart, y, x - runStart, 1, 'ink-5', pal)
          runStart = -1
        }
      }
    }
  }
  for (let y = 0; y < SCREEN_H; y++) {
    for (let x = 0; x < SCREEN_W; x++) {
      if (!inPaved(x, y) || inPond(x, y)) continue
      const edge =
        !inPaved(x - 1, y) ||
        !inPaved(x + 1, y) ||
        !inPaved(x, y - 1) ||
        !inPaved(x, y + 1) ||
        inPond(x - 1, y) ||
        inPond(x + 1, y) ||
        inPond(x, y - 1) ||
        inPond(x, y + 1)
      if (edge) {
        rect(ctx, x, y, 1, 1, 'ink-3', pal)
        continue
      }
      const band = Math.floor(y / 12)
      const horizontalSeam = y % 12 === 0
      const verticalSeam = (x + (band % 2) * 12) % 24 === 0
      if (horizontalSeam && verticalSeam) rect(ctx, x, y, 1, 1, 'ink-3', pal)
      else if (horizontalSeam || verticalSeam) rect(ctx, x, y, 1, 1, 'ink-4', pal)
      else if (hash2(x, y, 3) < 0.018) rect(ctx, x, y, 1, 1, 'ink-4', pal)
      else if (hash2(x, y, 17) < 0.0025) rect(ctx, x, y, 1, 1, 'ink-3', pal)
    }
  }
  // Steps up to the torii.
  for (const [y, id] of [
    [80, 'ink-4'],
    [84, 'ink-3'],
    [92, 'ink-4'],
    [104, 'ink-3'],
  ]) {
    rect(ctx, 232, y, 80, 1, id, pal)
  }
}

const drawFlower = (ctx, x, y, petal, pal) => {
  rect(ctx, x + 1, y, 1, 1, petal, pal)
  rect(ctx, x, y + 1, 1, 1, petal, pal)
  rect(ctx, x + 2, y + 1, 1, 1, petal, pal)
  rect(ctx, x + 1, y + 2, 1, 1, petal, pal)
  rect(ctx, x + 1, y + 1, 1, 1, 'gold-4', pal)
  rect(ctx, x + 1, y + 3, 1, 2, 'green-2', pal)
}

const drawFlowers = (ctx, pal) => {
  const flowers = [
    [128, 72, 'ink-5'],
    [88, 70, 'red-3'],
    [118, 116, 'gold-4'],
    [66, 174, 'ink-5'],
    [142, 186, 'red-3'],
    [150, 250, 'ink-5'],
    [96, 248, 'gold-4'],
    [210, 58, 'red-3'],
    [326, 62, 'ink-5'],
    [380, 104, 'gold-4'],
    [442, 122, 'red-3'],
    [462, 132, 'ink-5'],
    [452, 214, 'gold-4'],
    [408, 246, 'red-3'],
    [146, 102, 'ink-5'],
  ]
  for (const [x, y, petal] of flowers) {
    if (inPaved(x, y) || inPaved(x + 2, y + 2) || inPond(x + 1, y + 2)) continue
    drawFlower(ctx, x, y, petal, pal)
  }
}

const drawBlob = (ctx, cx, cy, circles, pal, opts = {}) => {
  const outline = opts.outline ?? 'ink-0'
  const base = opts.base ?? 'green-2'
  const light = opts.light ?? 'green-3'
  const bright = opts.bright ?? 'green-4'
  const shine = opts.shine ?? 'green-5'
  const shade = opts.shade ?? 'green-1'
  const seed = opts.seed ?? 1
  let minX = Infinity
  let minY = Infinity
  let maxX = -Infinity
  let maxY = -Infinity
  for (const c of circles) {
    minX = Math.min(minX, Math.floor(c.x - c.r))
    minY = Math.min(minY, Math.floor(c.y - c.r))
    maxX = Math.max(maxX, Math.ceil(c.x + c.r))
    maxY = Math.max(maxY, Math.ceil(c.y + c.r))
  }
  const w = maxX - minX + 1
  const h = maxY - minY + 1
  const mask = createMask(w, h)
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const px = minX + x
      const py = minY + y
      for (const c of circles) {
        if ((px - c.x) * (px - c.x) + (py - c.y) * (py - c.y) <= c.r * c.r) {
          maskSet(mask, x, y)
          break
        }
      }
    }
  }
  const dist = distanceMap(mask)
  const colors = { o: outline, b: base, l: light, r: bright, s: shine, d: shade }
  const maxR = opts.maxR ?? Math.max(...circles.map((c) => c.r))
  for (let y = 0; y < h; y++) {
    let current = null
    let runStart = -1
    for (let x = 0; x <= w; x++) {
      let key = null
      if (x < w && mask.data[y * w + x]) {
        const px = minX + x
        const py = minY + y
        if (dist[y * w + x] <= 1) key = 'o'
        else {
          const nx = (px - cx) / maxR
          const ny = (py - cy) / maxR
          const noise = hash2(px, py, seed)
          const clump = hash2(Math.floor(px / 3), Math.floor(py / 3), seed + 5)
          const g = nx * 0.5 + ny + (clump - 0.5) * 0.5
          if (g > 0.72) key = 'd'
          else if (g < -0.52) key = noise < 0.45 ? 's' : 'r'
          else if (g < -0.14) key = noise < 0.2 ? 's' : 'r'
          else if (g > 0.42) key = 'd'
          else if (noise < 0.08) key = 'l'
          else key = 'b'
        }
      }
      if (key !== current) {
        if (current) rect(ctx, minX + runStart, minY + y, x - runStart, 1, colors[current], pal)
        current = key
        runStart = x
      }
    }
  }
}

const drawTree = (ctx, cx, cy, r, pal, seed) => {
  // Ground shadow.
  fillEllipse(ctx, cx, cy + Math.round(r * 0.86), Math.round(r * 0.72), 3, 'green-2', pal, 0.8)
  // Trunk.
  const trunkTop = cy + Math.round(r * 0.3)
  const trunkH = Math.round(r * 0.55) + 4
  rect(ctx, cx - 3, trunkTop, 7, trunkH, 'ink-0', pal)
  rect(ctx, cx - 2, trunkTop, 5, trunkH - 1, 'gold-1', pal)
  rect(ctx, cx - 2, trunkTop, 1, trunkH - 1, 'gold-2', pal)
  rect(ctx, cx + 1, trunkTop + 2, 1, trunkH - 4, 'gold-1', pal)
  // Canopy.
  const circles = [
    { x: cx, y: cy, r },
    { x: cx - r * 0.55, y: cy + r * 0.28, r: r * 0.68 },
    { x: cx + r * 0.56, y: cy + r * 0.22, r: r * 0.7 },
    { x: cx, y: cy - r * 0.28, r: r * 0.72 },
  ]
  drawBlob(ctx, cx, cy, circles, pal, { seed, maxR: r })
}

const drawBush = (ctx, cx, cy, r, pal, seed) => {
  fillEllipse(ctx, cx, cy + r * 0.7, r * 0.8, 2, 'green-2', pal, 0.7)
  const circles = [
    { x: cx, y: cy, r: r * 0.85 },
    { x: cx - r * 0.5, y: cy + r * 0.2, r: r * 0.6 },
    { x: cx + r * 0.5, y: cy + r * 0.2, r: r * 0.6 },
  ]
  drawBlob(ctx, cx, cy + r * 0.2, circles, pal, { seed, maxR: r * 0.85 })
}

const drawTorii = (ctx, pal) => {
  const box = (x, y, w, h, fill, outline = 'ink-0') => {
    rect(ctx, x, y, w, h, outline, pal)
    rect(ctx, x + 1, y + 1, w - 2, h - 2, fill, pal)
  }
  // Pillars.
  for (const x of [247, 290]) {
    box(x, 34, 8, 42, 'red-2')
    rect(ctx, x + 1, 35, 1, 39, 'red-3', pal)
    rect(ctx, x + 6, 35, 1, 39, 'red-1', pal)
  }
  // Plinth stones.
  for (const x of [243, 286]) {
    rect(ctx, x, 73, 16, 7, 'ink-0', pal)
    rect(ctx, x + 1, 74, 14, 5, 'ink-4', pal)
    rect(ctx, x + 2, 74, 12, 1, 'ink-5', pal)
    rect(ctx, x + 2, 78, 12, 1, 'ink-3', pal)
  }
  // Upper beam (dark cap with upturned tips).
  box(231, 18, 8, 8, 'ink-1')
  box(305, 18, 8, 8, 'ink-1')
  box(235, 21, 74, 10, 'ink-1')
  rect(ctx, 236, 22, 72, 2, 'ink-2', pal)
  // Red beam under the cap.
  box(238, 30, 68, 7, 'red-2')
  rect(ctx, 239, 31, 66, 1, 'red-3', pal)
  rect(ctx, 239, 35, 66, 1, 'red-1', pal)
  // Second beam and plaque.
  box(241, 44, 62, 6, 'red-2')
  rect(ctx, 242, 45, 60, 1, 'red-3', pal)
  box(264, 31, 16, 17, 'ink-5')
  rect(ctx, 267, 34, 10, 2, 'gold-4', pal)
  rect(ctx, 267, 38, 10, 2, 'gold-4', pal)
  rect(ctx, 267, 42, 6, 2, 'gold-4', pal)
}

const drawLantern = (ctx, x, y, pal) => {
  // 10 x 18 stone lantern.
  rect(ctx, x, y + 14, 10, 4, 'ink-0', pal)
  rect(ctx, x + 1, y + 15, 8, 2, 'ink-4', pal)
  rect(ctx, x + 3, y + 8, 4, 6, 'ink-0', pal)
  rect(ctx, x + 4, y + 8, 2, 6, 'ink-4', pal)
  rect(ctx, x + 1, y + 3, 8, 6, 'ink-0', pal)
  rect(ctx, x + 2, y + 4, 6, 4, 'ink-3', pal)
  rect(ctx, x + 4, y + 4, 2, 3, 'gold-4', pal)
  rect(ctx, x, y + 1, 10, 3, 'ink-0', pal)
  rect(ctx, x + 1, y + 1, 8, 2, 'ink-2', pal)
  rect(ctx, x + 2, y, 6, 1, 'ink-0', pal)
  rect(ctx, x + 3, y - 1, 4, 1, 'ink-2', pal)
}

const drawTreesAndBushes = (ctx, pal) => {
  const trees = [
    [42, 44, 22, 3],
    [186, 44, 20, 7],
    [352, 40, 21, 11],
    [452, 84, 17, 15],
    [438, 246, 15, 19],
  ]
  for (const [x, y, r, seed] of trees) drawTree(ctx, x, y, r, pal, seed)
  const bushes = [
    [128, 118, 6, 23],
    [362, 116, 8, 29],
    [462, 208, 7, 31],
    [152, 250, 8, 37],
    [392, 252, 7, 41],
  ]
  for (const [x, y, r, seed] of bushes) drawBush(ctx, x, y, r, pal, seed)
}

const drawSignpost = (ctx, theme, fonts, pal) => {
  const layout = signLayout(fonts, theme)
  drawSign(ctx, 24, 94, layout, theme, pal)
}

// -- Scene composition ---------------------------------------------------------

const drawSpriteShadow = (ctx, cx, cy, pal) => {
  fillEllipse(ctx, cx, cy, 7, 2, 'ink-0', pal, 0.22)
}

export const buildTownScene = (theme, fonts, pal, band, subtitles = 'npc') => {
  const base = document.createElement('canvas')
  base.width = SCREEN_W
  base.height = SCREEN_H
  const bctx = base.getContext('2d')
  bctx.imageSmoothingEnabled = false

  drawGrass(bctx, pal)
  drawPond(bctx, pal)
  drawPaved(bctx, pal)
  drawFlowers(bctx, pal)
  drawTreesAndBushes(bctx, pal)
  drawTorii(bctx, pal)
  drawLantern(bctx, 218, 98, pal)
  drawLantern(bctx, 324, 98, pal)
  drawSignpost(bctx, theme, fonts, pal)

  const overlay = document.createElement('canvas')
  overlay.width = SCREEN_W
  overlay.height = SCREEN_H
  const octx = overlay.getContext('2d')
  octx.imageSmoothingEnabled = false

  const plX = SPRITE.player.x
  const plY = SPRITE.player.y
  const npcX = SPRITE.npc.x
  const npcY = SPRITE.npc.y
  const kentaX = SPRITE.kenta.x
  const kentaY = SPRITE.kenta.y
  const plCenter = plX + 8
  const npcCenter = npcX + 8
  const kentaCenter = kentaX + 8

  drawSpriteShadow(octx, plCenter, plY + 22, pal)
  drawSpriteShadow(octx, npcCenter, npcY + 22, pal)
  drawSpriteShadow(octx, kentaCenter, kentaY + 22, pal)

  paintSprite(octx, KENTA.rows, KENTA.legend, pal, kentaX, kentaY)
  paintSprite(octx, PLAYER.rows, PLAYER.legend, pal, plX, plY)
  paintSprite(octx, TANAKA.rows, TANAKA.legend, pal, npcX, npcY)

  // A second NPC carries an Emote.
  drawEmote(octx, kentaCenter - 6, kentaY - 17, EMOTES[1], theme, pal)

  // Nameplate above the Listener.
  const nameplate = nameplateLayout(fonts, theme)
  const nameX = Math.max(
    4,
    Math.min(SCREEN_W - 4 - nameplate.frameW, Math.round(npcCenter - nameplate.frameW / 2)),
  )
  const nameY = npcY - nameplate.frameH - 3
  drawNameplate(octx, nameX, nameY, nameplate, theme, pal)

  // Subtitle bubbles.
  const npcBubble = bubbleLayout(NPC_LINES, fonts, theme)
  const npcBubbleX = Math.max(
    4,
    Math.min(SCREEN_W - 4 - npcBubble.frameW, Math.round(npcCenter - npcBubble.frameW / 2)),
  )
  const npcBubbleY = Math.max(4, nameY - 3 - npcBubble.tailH - npcBubble.frameH)
  let npcBox = null
  if (subtitles !== 'off') {
    drawBubble(octx, npcBubbleX, npcBubbleY, npcBubble, theme, fonts, pal, {
      seed: 3,
      tailX: Math.max(8, Math.min(npcBubble.frameW - 8, npcCenter - npcBubbleX)),
    })
    npcBox = {
      x: npcBubbleX,
      y: npcBubbleY,
      w: npcBubble.frameW,
      h: npcBubble.frameH + npcBubble.tailH,
    }
  }
  if (subtitles === 'both') {
    const playerBubble = bubbleLayout(PLAYER_LINES, fonts, theme)
    const playerX = Math.max(
      4,
      Math.min(SCREEN_W - 4 - playerBubble.frameW, Math.round(plCenter - playerBubble.frameW / 2)),
    )
    let playerY = plY - 4 - playerBubble.tailH - playerBubble.frameH
    if (npcBox) {
      const overlapX = playerX < npcBox.x + npcBox.w && playerX + playerBubble.frameW > npcBox.x
      const overlapY =
        playerY < npcBox.y + npcBox.h &&
        playerY + playerBubble.frameH + playerBubble.tailH > npcBox.y
      if (overlapX && overlapY) {
        playerY = npcBox.y - 5 - playerBubble.frameH - playerBubble.tailH
      }
    }
    playerY = Math.max(4, playerY)
    drawBubble(octx, playerX, playerY, playerBubble, theme, fonts, pal, {
      seed: 4,
      variant: 'player',
      tailX: Math.max(8, Math.min(playerBubble.frameW - 8, plCenter - playerX)),
    })
  }

  // HUD: clock top right, bag bottom left.
  const clock = clockLayout(fonts, theme, band)
  drawClock(octx, SCREEN_W - 8 - clock.frameW, 8, clock, theme, pal)

  const bag = bagLayout(theme)
  drawBag(octx, 8, SCREEN_H - 8 - bag.frameH, bag, theme, pal)

  return {
    base,
    overlay,
    ring: { x: npcCenter, y: npcY + 21 },
  }
}

export const buildMenuCanvas = (town, theme, fonts, pal) => {
  const canvas = document.createElement('canvas')
  canvas.width = SCREEN_W
  canvas.height = SCREEN_H
  const ctx = canvas.getContext('2d')
  ctx.imageSmoothingEnabled = false
  ctx.drawImage(town.base, 0, 0)
  ctx.drawImage(town.overlay, 0, 0)
  rect(ctx, 0, 0, SCREEN_W, SCREEN_H, 'ink-0', pal, 0.55)
  const layout = menuLayout(fonts, theme)
  const x = Math.round((SCREEN_W - layout.frameW) / 2)
  const y = Math.round((SCREEN_H - layout.frameH) / 2)
  drawMenu(ctx, x, y, layout, theme, pal)
  return canvas
}
