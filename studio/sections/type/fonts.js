// Font catalog, ready pairings, and Chapter 1 script lines for the Type section.

export const ROLE_KEYS = ['ui', 'dialogue', 'sign', 'nameplate', 'hud']
export const ROLE_LABELS = {
  ui: 'UI',
  dialogue: 'Dialogue',
  sign: 'Sign',
  nameplate: 'Nameplate',
  hud: 'HUD',
}

const family = (name) => `"${name}", sans-serif`

export const FONTS = [
  {
    id: 'dotgothic16',
    name: 'DotGothic16',
    family: family('DotGothic16'),
    kind: 'jp-pixel',
    weights: [400],
    sample: { dialogue: 16, sign: 16, nameplate: 16, clock: 12 },
  },
  {
    id: 'pixelmplus10',
    name: 'PixelMplus10',
    family: family('PixelMplus10'),
    kind: 'jp-pixel',
    weights: [400, 700],
    sample: { dialogue: 10, sign: 10, nameplate: 10, clock: 10 },
  },
  {
    id: 'pixelmplus12',
    name: 'PixelMplus12',
    family: family('PixelMplus12'),
    kind: 'jp-pixel',
    weights: [400, 700],
    sample: { dialogue: 12, sign: 12, nameplate: 12, clock: 12 },
  },
  {
    id: 'mplus-rounded-1c',
    name: 'M PLUS Rounded 1c',
    family: family('M PLUS Rounded 1c'),
    kind: 'rounded',
    weights: [400, 500, 700],
    sample: { dialogue: 12, sign: 14, nameplate: 11, clock: 12 },
  },
  {
    id: 'zen-maru-gothic',
    name: 'Zen Maru Gothic',
    family: family('Zen Maru Gothic'),
    kind: 'rounded',
    weights: [400, 500, 700],
    sample: { dialogue: 12, sign: 14, nameplate: 11, clock: 12 },
  },
  {
    id: 'kiwi-maru',
    name: 'Kiwi Maru',
    family: family('Kiwi Maru'),
    kind: 'rounded',
    weights: [400, 500],
    sample: { dialogue: 12, sign: 14, nameplate: 11, clock: 12 },
  },
  {
    id: 'tsukimi-rounded',
    name: 'Tsukimi Rounded',
    family: family('Tsukimi Rounded'),
    kind: 'rounded',
    weights: [400, 500, 700],
    sample: { dialogue: 12, sign: 14, nameplate: 11, clock: 12 },
  },
  {
    id: 'hachi-maru-pop',
    name: 'Hachi Maru Pop',
    family: family('Hachi Maru Pop'),
    kind: 'rounded',
    weights: [400],
    sample: { dialogue: 12, sign: 14, nameplate: 11, clock: 12 },
  },
  {
    id: 'zen-kaku-gothic-new',
    name: 'Zen Kaku Gothic New',
    family: family('Zen Kaku Gothic New'),
    kind: 'sign',
    weights: [400, 500, 700],
    sample: { dialogue: 12, sign: 14, nameplate: 11, clock: 12 },
  },
  {
    id: 'biz-udgothic',
    name: 'BIZ UDGothic',
    family: family('BIZ UDGothic'),
    kind: 'sign',
    weights: [400, 700],
    sample: { dialogue: 12, sign: 14, nameplate: 11, clock: 12 },
  },
  {
    id: 'shippori-antique',
    name: 'Shippori Antique',
    family: family('Shippori Antique'),
    kind: 'sign',
    weights: [400],
    sample: { dialogue: 12, sign: 14, nameplate: 11, clock: 12 },
  },
  {
    id: 'dela-gothic-one',
    name: 'Dela Gothic One',
    family: family('Dela Gothic One'),
    kind: 'sign',
    weights: [400],
    sample: { dialogue: 14, sign: 16, nameplate: 12, clock: 12 },
  },
  {
    id: 'pixelify-sans',
    name: 'Pixelify Sans',
    family: family('Pixelify Sans'),
    kind: 'latin-pixel',
    weights: [400, 500, 600, 700],
    sample: { clock: 14, number: 16 },
  },
  {
    id: 'press-start-2p',
    name: 'Press Start 2P',
    family: family('Press Start 2P'),
    kind: 'latin-pixel',
    weights: [400],
    sample: { clock: 10, number: 12 },
  },
  {
    id: 'silkscreen',
    name: 'Silkscreen',
    family: family('Silkscreen'),
    kind: 'latin-pixel',
    weights: [400, 700],
    sample: { clock: 12, number: 14 },
  },
  {
    id: 'vt323',
    name: 'VT323',
    family: family('VT323'),
    kind: 'latin-pixel',
    weights: [400],
    sample: { clock: 16, number: 18 },
  },
]

export const FONT_GROUPS = [
  { kind: 'jp-pixel', label: 'Japanese pixel' },
  { kind: 'rounded', label: 'Rounded' },
  { kind: 'sign', label: 'Gothic and signs' },
  { kind: 'latin-pixel', label: 'Latin pixel' },
]

export const FONT_BY_FAMILY = new Map(FONTS.map((font) => [font.family, font]))
export const FONT_BY_NAME = new Map(FONTS.map((font) => [font.name, font]))

const F = Object.fromEntries(FONTS.map((font) => [font.id, font.family]))

const role = (fontId, size, weight = 400) => ({ family: F[fontId], size, weight })

export const PAIRINGS = [
  {
    id: 'dotgothic-night',
    name: 'DotGothic night',
    roles: {
      ui: role('dotgothic16', 11),
      dialogue: role('dotgothic16', 12),
      sign: role('dotgothic16', 16),
      nameplate: role('dotgothic16', 11),
      hud: role('pixelify-sans', 10, 600),
    },
  },
  {
    id: 'pixelmplus-story',
    name: 'PixelMplus story',
    roles: {
      ui: role('pixelmplus10', 10),
      dialogue: role('pixelmplus12', 12),
      sign: role('pixelmplus12', 12, 700),
      nameplate: role('pixelmplus10', 10),
      hud: role('pixelify-sans', 10, 600),
    },
  },
  {
    id: 'maru-soft',
    name: 'Maru soft',
    roles: {
      ui: role('mplus-rounded-1c', 11, 500),
      dialogue: role('mplus-rounded-1c', 12, 500),
      sign: role('mplus-rounded-1c', 15, 700),
      nameplate: role('mplus-rounded-1c', 10, 700),
      hud: role('pixelify-sans', 10, 600),
    },
  },
  {
    id: 'zen-maru-warm',
    name: 'Zen Maru warm',
    roles: {
      ui: role('zen-maru-gothic', 11, 500),
      dialogue: role('zen-maru-gothic', 13, 500),
      sign: role('zen-maru-gothic', 16, 700),
      nameplate: role('zen-maru-gothic', 11, 700),
      hud: role('press-start-2p', 8),
    },
  },
  {
    id: 'kiwi-picture-book',
    name: 'Kiwi picture book',
    roles: {
      ui: role('kiwi-maru', 11),
      dialogue: role('kiwi-maru', 13),
      sign: role('kiwi-maru', 16, 500),
      nameplate: role('kiwi-maru', 11, 500),
      hud: role('silkscreen', 10),
    },
  },
  {
    id: 'town-signs',
    name: 'Town signs',
    roles: {
      ui: role('zen-kaku-gothic-new', 11, 500),
      dialogue: role('zen-kaku-gothic-new', 12),
      sign: role('dela-gothic-one', 14),
      nameplate: role('biz-udgothic', 10, 700),
      hud: role('vt323', 14),
    },
  },
]

export const DEFAULT_ROLES = PAIRINGS[0].roles

export const LEVELS = [
  { id: 'pre-n5', label: 'Pre-N5' },
  { id: 'n5', label: 'N5' },
  { id: 'n4', label: 'N4' },
  { id: 'n3', label: 'N3' },
  { id: 'n2', label: 'N2' },
  { id: 'n1', label: 'N1' },
]

export const LEVEL_LABEL = Object.fromEntries(LEVELS.map((level) => [level.id, level.label]))

export const DEFAULT_SCRIPT = { level: 'n5', furiganaSize: 6, placement: 'above' }
export const DEFAULT_PREVIEW = { scale: 2, snap: true }

// Script lines per Level, with ruby as `r` on the kanji it covers.
export const LINES = {
  'pre-n5': [{ t: 'すみません。 コーポさくらは どこ ですか。' }],
  n5: [
    { t: 'コーポさくら？ ああ、' },
    { t: '神社', r: 'じんじゃ' },
    { t: 'の ' },
    { t: '後ろ', r: 'うしろ' },
    { t: 'の ' },
    { t: '黄色', r: 'きいろ' },
    { t: 'い たてものですよ。' },
  ],
  n4: [
    { t: 'よろしく' },
    { t: 'お願い', r: 'ねがい' },
    { t: 'します。 ' },
    { t: '引っ越し', r: 'ひっこし' },
    { t: 'てきました。' },
  ],
  n3: [{ t: '転入届', r: 'てんにゅうとどけ' }, { t: 'を ' }, { t: '書いてください。' }],
  n2: [{ t: 'コーポさくらは 神社の後ろの 黄色い たてものですよ。' }],
  n1: [{ t: 'お世話になります。 坂下町は 住みやすいところです。' }],
}

export const BAND_TIMES = {
  morning: '08:10',
  day: '14:00',
  evening: '17:15',
  night: '21:40',
}

// Scene text follows the Level's script too: kana only at pre-N5, furigana at N5 and N4.
export const sceneScript = (level) => ({
  kanaOnly: level === 'pre-n5',
  furigana: level === 'n5' || level === 'n4',
})
