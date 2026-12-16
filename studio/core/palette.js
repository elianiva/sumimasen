// The game palette: 8 ramps of 6 colours, 48 in total, darkest first. Each colour has an id such
// as 'green-3' (ramp, step 0–5). Sections paint with ids, never with raw hex, so a palette edit
// repaints every UI element, glyph, and sprite in the studio.

import { store } from './store.js'

export const RAMP_NAMES = ['ink', 'skin', 'red', 'gold', 'green', 'teal', 'blue', 'violet']
export const STEPS = 6

export const PRESETS = {
  'Sakashita bright': {
    ink: ['#2b1d2f', '#4a3448', '#6e5866', '#9c8a8c', '#cbbfb4', '#f6efe3'],
    skin: ['#5c2e2e', '#8f4a3c', '#c7745a', '#e8a27c', '#f6c9a4', '#fde8d2'],
    red: ['#4f1a33', '#8c2241', '#d23c4f', '#f06b6b', '#f7a3b0', '#ffd6dc'],
    gold: ['#6b3418', '#b45a1e', '#e88a2a', '#f6b93b', '#ffe066', '#fff4b8'],
    green: ['#1f3a2e', '#2e6b3a', '#4c9a3f', '#86c64a', '#c3e46a', '#ecf7b4'],
    teal: ['#173b4a', '#1d6b77', '#2aa39b', '#4fd1b8', '#9eeed6', '#dbfbef'],
    blue: ['#1e2350', '#2c3d8f', '#3f6bd1', '#5fa2f0', '#9ccff9', '#d9f0ff'],
    violet: ['#2a1a4a', '#4b2a7a', '#7344b0', '#a272de', '#cfa6f2', '#efdcff'],
  },
  'Soft afternoon': {
    ink: ['#33263a', '#55445a', '#7a6b78', '#a69a9c', '#d3cac0', '#f7f2e8'],
    skin: ['#62393a', '#94594a', '#c28066', '#e0a988', '#f2cfb0', '#fbeadb'],
    red: ['#55283c', '#8a3a50', '#c45a63', '#e2837f', '#efb2b5', '#fadcdf'],
    gold: ['#6b4126', '#a86a35', '#d4954a', '#e8bd68', '#f3dc8e', '#fbf2cc'],
    green: ['#28413a', '#3d6b4c', '#5e9459', '#8fbb6d', '#c2dc92', '#eaf3cb'],
    teal: ['#213f4b', '#2f6a72', '#4b9a93', '#73c2b1', '#ade3d3', '#e1f6ef'],
    blue: ['#262b55', '#384b8a', '#5577c2', '#7aa8e0', '#aed1f2', '#e2f1fc'],
    violet: ['#30244d', '#523c7c', '#7a5cab', '#a387d0', '#cdb6ea', '#efe4fb'],
  },
}

export const DEFAULT_PRESET = 'Sakashita bright'

/** The current palette as `{ id: hex }`, with 48 entries. */
export const colors = () => {
  const ramps = store.get('palette.ramps', PRESETS[DEFAULT_PRESET])
  const out = {}
  for (const ramp of RAMP_NAMES) {
    for (let step = 0; step < STEPS; step++) out[`${ramp}-${step}`] = ramps[ramp][step]
  }
  return out
}

/** One colour by id, such as `color('ink-0')` for the outline colour. */
export const color = (id) => colors()[id] ?? '#ff00ff'

// Time of day is a palette swap: each band maps every palette colour to another palette colour.
// A band tints and darkens a colour, then snaps the result back to the nearest palette entry, so
// the swap never leaves the palette.
export const BANDS = {
  morning: { tint: [255, 214, 190], mix: 0.18, light: 1.04 },
  day: { tint: [255, 255, 255], mix: 0, light: 1 },
  evening: { tint: [255, 140, 90], mix: 0.3, light: 0.86 },
  night: { tint: [70, 70, 160], mix: 0.45, light: 0.55 },
}

export const hexToRgb = (hex) => {
  const n = Number.parseInt(hex.slice(1), 16)
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255]
}

export const rgbToHex = (rgb) =>
  `#${rgb
    .map((c) =>
      Math.round(Math.max(0, Math.min(255, c)))
        .toString(16)
        .padStart(2, '0'),
    )
    .join('')}`

// "Redmean" distance: cheap and close enough to perceived difference for snapping to a palette.
const distance = ([r1, g1, b1], [r2, g2, b2]) => {
  const rm = (r1 + r2) / 2
  const dr = r1 - r2
  const dg = g1 - g2
  const db = b1 - b2
  return (2 + rm / 256) * dr * dr + 4 * dg * dg + (2 + (255 - rm) / 256) * db * db
}

/** The id of the palette colour nearest to an RGB triple. */
export const nearest = (rgb, palette = colors()) => {
  let best = ''
  let bestD = Infinity
  for (const [id, hex] of Object.entries(palette)) {
    const d = distance(rgb, hexToRgb(hex))
    if (d < bestD) {
      bestD = d
      best = id
    }
  }
  return best
}

/** `{ id: hex }` for a time band: the colour each palette entry swaps to. */
export const bandColors = (band = store.get('palette.band', 'day')) => {
  const palette = colors()
  const { tint, mix, light } = BANDS[band] ?? BANDS.day
  const out = {}
  for (const [id, hex] of Object.entries(palette)) {
    const rgb = hexToRgb(hex).map((c, i) => (c * (1 - mix) + ((c * tint[i]) / 255) * mix) * light)
    out[id] = palette[nearest(rgb, palette)]
  }
  return out
}
