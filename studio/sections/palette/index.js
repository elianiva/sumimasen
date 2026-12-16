// The Palette tab: pick a preset, edit any of the 48 colours, and preview a small town scene in
// every time band at once.

import { store, pin } from '../../core/store.js'
import {
  PRESETS,
  DEFAULT_PRESET,
  RAMP_NAMES,
  STEPS,
  BANDS,
  colors,
  bandColors,
} from '../../core/palette.js'
import { h, pixelCanvas, paintGrid, paintRect } from '../../core/pixel.js'

export const title = 'Palette'

const ramps = () => store.get('palette.ramps', PRESETS[DEFAULT_PRESET])

// A 48 × 32 scene: sky, a roof, a wall with a window, a tree, and grass.
const SCENE = [
  'ssssssssssssssssssssssssssssssssssssssssssssssss',
  'ssssssssssssssssssssssssssssssssssssssssssssssss',
  'sssssssssSSSSssssssssssssssssssssssssssssssssss',
  'ssssssssSSSSSSsssssssssssssssssssssssssssssssss',
  'sssssssssSSSSsssssssssssssssssssssssooosssssss',
  'sssssssssssssssssssssssssssssssssssoTTToossssss',
  'ssssssssoooooooooooooooooooosssssoTTtTTToosssss',
  'sssssssoRRRRRRRRRRRRRRRRRRRRosssoTTTTTtTTosssss',
  'ssssssoRRRRRRRRRRRRRRRRRRRRRRoosoTtTTTTTTTossss',
  'sssssoRRrrrrrrrrrrrrrrrrrrrrRRoooTTTTTtTTTossss',
  'ssssoooooooooooooooooooooooooooooTTtTTTTTTossss',
  'sssssoWWWWWWWWWWWWWWWWWWWWWWWosssoTTTTTTtoossss',
  'sssssoWWWWWWWWWWWWWWWWWWWWWWWossssoooTooosssss',
  'sssssoWWoooooWWWWWWWWoooooWWWossssssoboosssss',
  'sssssoWWoLLLoWWWWWWWWoDDDoWWWosssssssobosssss',
  'sssssoWWoLLLoWWWWWWWWoDDDoWWWosssssssobosssss',
  'sssssoWWoooooWWWWWWWWoDdDoWWWosssssssobosssss',
  'sssssowwwwwwwwwwwwwwwoDDDowwwosssssssobosssss',
  'gggggooooooooooooooooopppooooogggggggobogggggg',
  'gggggggggGgggggggggggpppgggggggggGgggggggggggg',
  'ggggggggggggggggGggggpppggggggggggggggGggggggg',
  'gggGgggggggggggggggggpppgggggggfgggggggggggggg',
  'ggggggggggggfggggggggpppggggggfFfggggggggggggg',
  'gggggggggggfFfgggggggpppgggggggfgggggggggGgggg',
  'ggggggggggggfggggggggpppgggggggggggggggggggggg',
  'ggggGggggggggggggggggpppggggggggggGggggggggggg',
  'ggggggggggggggggggggpppppgggggggggggggggggggggg',
  'ggggggggggggggggggggppppppgggggggggggggggggggg',
  'ggggggggggggGggggggpppppppgggggggggggggGgggggg',
  'gggggggggggggggggggppppppppggggggggggggggggggg',
  'ggggggggggggggggggppppppppppgggggggggggggggggg',
  'gggggggggggggggggpppppppppppgggggggggggggggggg',
]

const LEGEND = {
  s: 'blue-4',
  S: 'ink-5',
  o: 'ink-0',
  R: 'red-2',
  r: 'red-1',
  W: 'gold-5',
  w: 'skin-4',
  L: 'gold-4',
  D: 'skin-1',
  d: 'gold-3',
  T: 'green-3',
  t: 'green-4',
  b: 'skin-0',
  g: 'green-2',
  G: 'green-3',
  f: 'red-4',
  F: 'gold-4',
  p: 'ink-4',
}

const drawScene = (band, scale = 3) => {
  const canvas = pixelCanvas(48, 32, scale)
  canvas.className = 'pixel'
  // Pad short rows with their last pixel so every row spans the full 48 pixels.
  const rows = SCENE.map((row) => row.padEnd(48, row.at(-1)))
  paintGrid(canvas.getContext('2d'), rows, LEGEND, { palette: bandColors(band) })
  return canvas
}

const drawSwatches = (scale = 6) => {
  const canvas = pixelCanvas(STEPS * 4, RAMP_NAMES.length * 4, scale)
  const ctx = canvas.getContext('2d')
  RAMP_NAMES.forEach((ramp, y) => {
    for (let step = 0; step < STEPS; step++)
      paintRect(ctx, step * 4, y * 4, 4, 4, `${ramp}-${step}`, colors())
  })
  return canvas
}

const setColor = (ramp, step, hex) => {
  const next = structuredClone(ramps())
  next[ramp][step] = hex
  store.set('palette.ramps', next)
}

export const mount = (root) => {
  const render = () => {
    const current = ramps()
    const presetName = Object.entries(PRESETS).find(
      ([, p]) => JSON.stringify(p) === JSON.stringify(current),
    )?.[0]
    const band = store.get('palette.band', 'day')

    const presetChips = h(
      'div',
      { class: 'row' },
      Object.keys(PRESETS).map((name) =>
        h(
          'button',
          {
            class: 'chip',
            'aria-pressed': String(name === presetName),
            onclick: () => store.set('palette.ramps', structuredClone(PRESETS[name])),
          },
          name,
        ),
      ),
      h(
        'button',
        {
          class: 'chip',
          onclick: () =>
            pin({
              section: 'palette',
              title: presetName ?? 'Custom palette',
              thumb: drawSwatches().toDataURL(),
            }),
        },
        'Pin',
      ),
    )

    const rampRows = h(
      'div',
      { class: 'stack' },
      RAMP_NAMES.map((ramp) =>
        h(
          'div',
          { class: 'row', style: 'flex-wrap:nowrap' },
          h('span', { class: 'label', style: 'width:56px' }, ramp),
          current[ramp].map((hex, step) =>
            h(
              'label',
              { class: 'swatch', title: `${ramp}-${step} ${hex}`, style: `background:${hex}` },
              h('input', {
                type: 'color',
                value: hex,
                oninput: (e) => setColor(ramp, step, e.target.value),
              }),
            ),
          ),
        ),
      ),
    )

    const bandScenes = h(
      'div',
      { class: 'grid', style: 'grid-template-columns:repeat(auto-fill,minmax(190px,1fr))' },
      Object.keys(BANDS).map((name) =>
        h(
          'div',
          {
            class: 'card',
            'aria-selected': String(name === band),
            onclick: () => store.set('palette.band', name),
          },
          h('div', { class: 'stage' }, drawScene(name)),
          h('span', { class: 'label' }, name),
        ),
      ),
    )

    root.replaceChildren(
      h('div', { class: 'section-head' }, h('h1', {}, 'Palette'), presetChips),
      h(
        'div',
        { class: 'split' },
        h('div', { class: 'panel' }, h('h2', {}, '48 colours'), rampRows),
        h(
          'div',
          { class: 'stack' },
          h('div', { class: 'panel' }, h('div', { class: 'stage' }, drawScene(band, 8))),
          h('div', { class: 'panel' }, h('h2', {}, 'Time of day'), bandScenes),
        ),
      ),
    )
  }

  const style = h(
    'style',
    {},
    `.swatch{width:28px;height:28px;border-radius:6px;border:1px solid var(--line);cursor:pointer;display:inline-block}
.swatch input{opacity:0;width:100%;height:100%;cursor:pointer;border:0;padding:0}`,
  )
  document.head.append(style)
  render()
  const off = store.subscribe((key) => {
    if (key === 'palette.ramps' || key === 'palette.band' || key === '*') render()
  })
  return () => {
    off()
    style.remove()
  }
}

export const summary = () => {
  const current = ramps()
  const name = Object.entries(PRESETS).find(
    ([, p]) => JSON.stringify(p) === JSON.stringify(current),
  )?.[0]
  return [
    `- Palette: ${name ?? 'custom'} (8 ramps × 6 steps).`,
    ...RAMP_NAMES.map((r) => `  - ${r}: ${current[r].join(' ')}`),
  ]
}
