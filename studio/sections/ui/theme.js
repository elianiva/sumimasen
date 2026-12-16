// The UI tab's shared theme: four frame styles, the shared knobs under `ui.*`, and the
// type roles read from `type.roles`. Every colour is a palette id, resolved through
// bandColors() at paint time so the time band and palette edits repaint the studio.

import { store } from '../../core/store.js'
import { colors } from '../../core/palette.js'

export const STYLES = {
  rounded: {
    name: 'Rounded bubble',
    corner: 6,
    padding: 4,
    shadow: 2,
    border: 'ink-0',
    fill: 'ink-5',
    text: 'ink-0',
    accent: 'teal-2',
    shadowColor: 'ink-2',
    borderWidth: 1,
    shadowAlpha: 0.35,
    fillAlpha: 1,
    texture: 'soft',
    cornerKind: 'round',
  },
  washi: {
    name: 'Washi paper',
    corner: 2,
    padding: 4,
    shadow: 2,
    border: 'ink-0',
    fill: 'skin-5',
    text: 'ink-0',
    accent: 'red-2',
    shadowColor: 'ink-1',
    borderWidth: 1,
    shadowAlpha: 0.55,
    fillAlpha: 1,
    texture: 'washi',
    cornerKind: 'chamfer',
  },
  retro: {
    name: 'Chunky retro',
    corner: 0,
    padding: 4,
    shadow: 3,
    border: 'ink-0',
    fill: 'teal-2',
    text: 'ink-5',
    accent: 'gold-4',
    shadowColor: 'ink-0',
    borderWidth: 2,
    shadowAlpha: 1,
    fillAlpha: 1,
    texture: 'retro',
    cornerKind: 'round',
  },
  glass: {
    name: 'Dark glass',
    corner: 4,
    padding: 4,
    shadow: 0,
    border: 'teal-4',
    fill: 'ink-0',
    text: 'ink-5',
    accent: 'teal-4',
    shadowColor: 'ink-0',
    borderWidth: 1,
    shadowAlpha: 0.35,
    fillAlpha: 0.84,
    texture: 'glass',
    cornerKind: 'round',
  },
}

export const STYLE_ORDER = ['rounded', 'washi', 'retro', 'glass']
export const SUBTITLE_MODES = ['off', 'npc', 'both']
export const SUBTITLE_LABELS = { off: 'Off', npc: 'NPC', both: 'Both' }
export const SCREEN_MODES = ['town', 'menu', 'phone']
export const SCREEN_LABELS = { town: 'Town', menu: 'Menu', phone: 'Phone' }

export const COLOR_KNOBS = [
  { key: 'border', label: 'Border' },
  { key: 'fill', label: 'Fill' },
  { key: 'text', label: 'Text' },
  { key: 'accent', label: 'Accent' },
  { key: 'shadowColor', label: 'Shadow' },
]

const NUM_KNOBS = {
  corner: { min: 0, max: 12 },
  padding: { min: 0, max: 12 },
  shadow: { min: 0, max: 8 },
}

const readNumber = (key, fallback, { min, max }) => {
  const value = store.get(key)
  if (value === undefined || value === null || value === '') return fallback
  const n = Number(value)
  if (!Number.isFinite(n)) return fallback
  return Math.max(min, Math.min(max, Math.round(n)))
}

const readColor = (key, fallback, palette) => {
  const value = store.get(key, fallback)
  return typeof value === 'string' && Object.hasOwn(palette, value) ? value : fallback
}

export const currentStyleId = () => {
  const id = store.get('ui.style', 'rounded')
  return Object.hasOwn(STYLES, id) ? id : 'rounded'
}

export const currentSubtitles = () => {
  const mode = store.get('ui.subtitles', 'npc')
  return SUBTITLE_MODES.includes(mode) ? mode : 'npc'
}

export const currentScreen = () => {
  const mode = store.get('ui.screen', 'town')
  return SCREEN_MODES.includes(mode) ? mode : 'town'
}

/** The current theme, with every knob resolved and validated against the palette. */
export const readTheme = () => {
  const palette = colors()
  const styleId = currentStyleId()
  const preset = STYLES[styleId]
  return {
    style: styleId,
    name: preset.name,
    borderWidth: preset.borderWidth,
    shadowAlpha: preset.shadowAlpha,
    fillAlpha: preset.fillAlpha,
    texture: preset.texture,
    cornerKind: preset.cornerKind,
    corner: readNumber('ui.corner', preset.corner, NUM_KNOBS.corner),
    padding: readNumber('ui.padding', preset.padding, NUM_KNOBS.padding),
    shadow: readNumber('ui.shadow', preset.shadow, NUM_KNOBS.shadow),
    border: readColor('ui.border', preset.border, palette),
    fill: readColor('ui.fill', preset.fill, palette),
    text: readColor('ui.text', preset.text, palette),
    accent: readColor('ui.accent', preset.accent, palette),
    shadowColor: readColor('ui.shadowColor', preset.shadowColor, palette),
    subtitles: currentSubtitles(),
    screen: currentScreen(),
  }
}

/** A full theme object for a style preset, used by the style thumbnails and resets. */
export const presetTheme = (styleId, overrides = {}) => {
  const preset = STYLES[styleId] ?? STYLES.rounded
  return {
    style: STYLES[styleId] ? styleId : 'rounded',
    name: preset.name,
    borderWidth: preset.borderWidth,
    shadowAlpha: preset.shadowAlpha,
    fillAlpha: preset.fillAlpha,
    texture: preset.texture,
    cornerKind: preset.cornerKind,
    corner: preset.corner,
    padding: preset.padding,
    shadow: preset.shadow,
    border: preset.border,
    fill: preset.fill,
    text: preset.text,
    accent: preset.accent,
    shadowColor: preset.shadowColor,
    subtitles: 'npc',
    screen: 'town',
    ...overrides,
  }
}

/** Write a style preset into the store, resetting every shared knob to its look. */
export const applyStyle = (styleId) => {
  const preset = STYLES[styleId]
  if (!preset) return
  store.set('ui.style', styleId)
  store.set('ui.corner', preset.corner)
  store.set('ui.padding', preset.padding)
  store.set('ui.shadow', preset.shadow)
  store.set('ui.border', preset.border)
  store.set('ui.fill', preset.fill)
  store.set('ui.text', preset.text)
  store.set('ui.accent', preset.accent)
  store.set('ui.shadowColor', preset.shadowColor)
}

export const knobsSummary = (theme) =>
  `corner ${theme.corner} · padding ${theme.padding} · shadow ${theme.shadow} · border ${theme.border} · fill ${theme.fill} · text ${theme.text} · accent ${theme.accent} · shadow colour ${theme.shadowColor}`

// Type roles: ui, dialogue, sign, nameplate, hud. Size is in art pixels at 480 x 270.
export const FONT_FALLBACKS = {
  ui: { family: '"DotGothic16", sans-serif', size: 9, weight: 400 },
  dialogue: { family: '"DotGothic16", sans-serif', size: 9, weight: 400 },
  sign: { family: '"DotGothic16", sans-serif', size: 11, weight: 400 },
  nameplate: { family: '"DotGothic16", sans-serif', size: 7, weight: 400 },
  hud: { family: '"DotGothic16", sans-serif', size: 8, weight: 400 },
}

const GENERIC_FAMILIES = new Set([
  'sans-serif',
  'serif',
  'monospace',
  'system-ui',
  'cursive',
  'fantasy',
  'ui-sans-serif',
  'ui-serif',
  'ui-monospace',
  'ui-rounded',
])

export const normalizeFamily = (family, fallback) => {
  const source = typeof family === 'string' && family.trim() ? family.trim() : fallback
  const parts = source
    .split(',')
    .map((part) => part.trim())
    .filter(Boolean)
  const normalized = parts.map((part) => {
    if (/^["']/.test(part)) return part
    if (GENERIC_FAMILIES.has(part.toLowerCase())) return part
    if (/\s/.test(part)) return `"${part}"`
    return part
  })
  if (!normalized.some((part) => GENERIC_FAMILIES.has(part.replace(/["']/g, '').toLowerCase()))) {
    normalized.push('sans-serif')
  }
  return normalized.join(', ')
}

/** Read the five type roles, with a DotGothic16 fallback for every unset field. */
export const readFonts = () => {
  const raw = store.get('type.roles', {})
  const roles = raw && typeof raw === 'object' ? raw : {}
  const out = {}
  for (const [role, fallback] of Object.entries(FONT_FALLBACKS)) {
    const entry = roles[role] && typeof roles[role] === 'object' ? roles[role] : {}
    const size = Number(entry.size)
    const weight = Number(entry.weight)
    out[role] = {
      family: normalizeFamily(entry.family, fallback.family),
      size: Number.isFinite(size) && size > 0 ? Math.max(4, Math.min(40, size)) : fallback.size,
      weight: Number.isFinite(weight)
        ? Math.max(100, Math.min(900, Math.round(weight)))
        : fallback.weight,
    }
  }
  return out
}
