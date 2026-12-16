// Characters tab: build a 16×24 sprite from layers, compare art directions across the Chapter 1
// cast, play walk/talk/idle/bow on a grass tile, explore portraits, pin variations, and summarise.

import { store, pin } from '../../core/store.js'
import { bandColors, RAMP_NAMES } from '../../core/palette.js'
import { pixelCanvas, h } from '../../core/pixel.js'
import {
  CAST,
  castById,
  defaultDirection,
  BODY_SHAPES,
  HAIR_STYLES,
  EYE_STYLES,
  OUTFIT_STYLES,
  PROPS,
  PROPORTIONS,
  OUTLINES,
  SHADING,
  PORTRAITS,
} from './cast.js'
import {
  drawSprite,
  drawStage,
  drawLineup,
  drawSheet,
  FRAME_W,
  FRAME_H,
  ANIMS,
  ANIM_FPS,
  STAGE_SIZE,
  LINEUP_W,
  LINEUP_H,
  SHEET_W,
  SHEET_H,
} from './sprites.js'
import { drawPortrait, PORTRAIT_SPEC } from './portrait.js'

export const title = 'Characters'

const ensureCss = () => {
  const href = new URL('./characters.css', import.meta.url).href
  if ([...document.querySelectorAll('link[rel=stylesheet]')].some((l) => l.href === href)) return
  document.head.append(h('link', { rel: 'stylesheet', href }))
}

const getDirection = () => ({ ...defaultDirection(), ...store.get('characters.direction', {}) })
const getOverrides = () => store.get('characters.cast', {})
const resolveCast = () =>
  CAST.map((c) => {
    const ov = getOverrides()[c.id]
    if (!ov) return c
    return {
      ...c,
      ...ov,
      id: c.id,
      name: c.name,
      role: c.role,
      outfit: { ...c.outfit, ...(ov.outfit ?? {}) },
    }
  })
const getActiveId = () => {
  const id = store.get('characters.active', CAST[0].id)
  return CAST.some((c) => c.id === id) ? id : CAST[0].id
}
const activeChar = () => {
  const list = resolveCast()
  return list.find((c) => c.id === getActiveId()) ?? list[0]
}
const getZoom = () => {
  const z = Number(store.get('characters.zoom', 6))
  return Math.min(8, Math.max(1, Math.round(Number.isFinite(z) ? z : 6)))
}
const getAnim = () => ({ anim: 'walk', dir: 'down', ...store.get('characters.anim', {}) })
const getPortrait = () => {
  const p = store.get('characters.portrait', 'bust')
  return PORTRAITS.some((o) => o.id === p) ? p : 'bust'
}

const labelOf = (list, id) => list.find((o) => o.id === id)?.label ?? id

const setDirection = (patch) => store.set('characters.direction', { ...getDirection(), ...patch })

const patchChar = (id, patch) => {
  const current = resolveCast().find((c) => c.id === id) ?? castById(id)
  const next = { ...current, ...patch, id: current.id, name: current.name, role: current.role }
  if (patch.outfit) next.outfit = { ...current.outfit, ...patch.outfit }
  store.set('characters.cast', { ...getOverrides(), [id]: next })
}

const ANIM_OPTIONS = [
  { id: 'walk', label: 'Walk' },
  { id: 'talk', label: 'Talk' },
  { id: 'idle', label: 'Idle' },
  { id: 'bow', label: 'Bow' },
]
const DIR_OPTIONS = [
  { id: 'down', label: 'Down' },
  { id: 'up', label: 'Up' },
  { id: 'left', label: 'Left' },
  { id: 'right', label: 'Right' },
]
const ZOOM_OPTIONS = Array.from({ length: 8 }, (_, i) => ({ id: i + 1, label: `${i + 1}×` }))

const seg = (options, active, onPick) =>
  h(
    'div',
    { class: 'seg' },
    options.map((o) =>
      h(
        'button',
        {
          class: 'chip',
          type: 'button',
          'aria-pressed': String(o.id === active),
          onclick: () => onPick(o.id),
        },
        o.label,
      ),
    ),
  )

const colourPicker = (label, value, onPick) => {
  const palette = bandColors()
  const details = h('details', { class: 'cpicker' })
  details.append(
    h(
      'summary',
      {},
      h('span', { class: 'swatch', style: `background:${palette[value] ?? '#000'}` }),
      h('span', {}, label),
    ),
    h(
      'div',
      { class: 'palette' },
      RAMP_NAMES.flatMap((ramp) => Array.from({ length: 6 }, (_, step) => `${ramp}-${step}`)).map(
        (id) =>
          h('button', {
            type: 'button',
            title: id,
            'aria-label': id,
            'aria-pressed': String(id === value),
            style: `background:${palette[id]}`,
            onclick: (event) => {
              event.preventDefault()
              details.open = false
              onPick(id)
            },
          }),
      ),
    ),
  )
  return details
}

const layerRow = (label, body) =>
  h('div', { class: 'layer-row' }, h('span', { class: 'label' }, label), body)

const makeThumb = (w, h, scale, draw) => {
  const canvas = document.createElement('canvas')
  canvas.width = w * scale
  canvas.height = h * scale
  const ctx = canvas.getContext('2d')
  ctx.imageSmoothingEnabled = false
  ctx.scale(scale, scale)
  draw(ctx)
  return canvas.toDataURL('image/png')
}

export function mount(root) {
  ensureCss()

  let disposed = false
  let raf = 0
  let lastDraw = 0

  const stageCanvas = pixelCanvas(STAGE_SIZE, STAGE_SIZE, getZoom())
  const sheetCanvas = pixelCanvas(SHEET_W, SHEET_H, 3)
  const lineupCanvas = pixelCanvas(LINEUP_W, LINEUP_H, 4)
  const portraitCanvas = pixelCanvas(32, 32, 6)

  const toolbar = h('div', { class: 'stage-toolbar' })
  const castGrid = h('div', { class: 'cast-presets' })
  const castCurrent = h('div', { class: 'cast-current' })
  const layersBox = h('div', { class: 'layers' })
  const optRows = h('div', { class: 'opt-rows' })
  const lineupNames = h('div', { class: 'lineup-names' })
  const portraitCards = h('div', { class: 'portrait-cards' })

  const stagePanel = h(
    'section',
    { class: 'panel' },
    h(
      'div',
      { class: 'panel-head' },
      h('h2', {}, 'Stage'),
      h(
        'button',
        { class: 'pin-btn', type: 'button', 'aria-label': 'Pin stage', onclick: pinStage },
        'Pin',
      ),
    ),
    toolbar,
    h('div', { class: 'stage stage-canvas-wrap' }, stageCanvas),
  )

  const sheetPanel = h(
    'section',
    { class: 'panel' },
    h('div', { class: 'panel-head' }, h('h2', {}, 'Sheet')),
    h('div', { class: 'stage sheet-wrap' }, sheetCanvas),
  )

  const editorPanel = h(
    'section',
    { class: 'panel editor-panel' },
    h('div', { class: 'panel-head' }, h('h2', {}, 'Cast')),
    castCurrent,
    castGrid,
    layersBox,
  )

  const directionPanel = h(
    'section',
    { class: 'panel' },
    h(
      'div',
      { class: 'panel-head' },
      h('h2', {}, 'Direction'),
      h(
        'button',
        { class: 'pin-btn', type: 'button', 'aria-label': 'Pin lineup', onclick: pinLineup },
        'Pin',
      ),
    ),
    h(
      'div',
      { class: 'dir-grid' },
      optRows,
      h(
        'div',
        { class: 'lineup-wrap' },
        h('div', { class: 'stage lineup-stage' }, lineupCanvas),
        lineupNames,
      ),
    ),
  )

  const portraitPanel = h(
    'section',
    { class: 'panel' },
    h(
      'div',
      { class: 'panel-head' },
      h('h2', {}, 'Portrait'),
      h(
        'button',
        { class: 'pin-btn', type: 'button', 'aria-label': 'Pin portrait', onclick: pinPortrait },
        'Pin',
      ),
    ),
    h(
      'div',
      { class: 'portrait-layout' },
      portraitCards,
      h('div', { class: 'stage portrait-stage' }, portraitCanvas),
    ),
  )

  const container = h(
    'div',
    { class: 'chars' },
    h(
      'div',
      { class: 'chars-main' },
      h('div', { class: 'chars-left' }, stagePanel, sheetPanel),
      editorPanel,
    ),
    directionPanel,
    portraitPanel,
  )

  root.replaceChildren(h('div', { class: 'section-head' }, h('h1', {}, 'Characters')), container)

  lineupCanvas.addEventListener('click', (event) => {
    const rect = lineupCanvas.getBoundingClientRect()
    if (rect.width <= 0) return
    const slot = Math.floor(((event.clientX - rect.left) / rect.width) * CAST.length)
    const id = CAST[Math.max(0, Math.min(CAST.length - 1, slot))]?.id
    if (id) store.set('characters.active', id)
  })

  const sync = () => {
    const direction = getDirection()
    const castList = resolveCast()
    const active = activeChar()
    const { anim, dir } = getAnim()
    const zoom = getZoom()
    const palette = bandColors()
    const portraitMode = getPortrait()

    toolbar.replaceChildren(
      seg(ANIM_OPTIONS, anim, (v) => store.set('characters.anim', { ...getAnim(), anim: v })),
      seg(DIR_OPTIONS, dir, (v) => store.set('characters.anim', { ...getAnim(), dir: v })),
      seg(ZOOM_OPTIONS, zoom, (v) => store.set('characters.zoom', v)),
      h('span', { class: 'spacer' }),
    )
    stageCanvas.style.width = `${STAGE_SIZE * zoom}px`
    stageCanvas.style.height = `${STAGE_SIZE * zoom}px`

    castCurrent.replaceChildren(h('strong', {}, active.name), h('span', {}, active.role))

    castGrid.replaceChildren(
      ...castList.map((c) => {
        const canvas = pixelCanvas(FRAME_W, FRAME_H, 2)
        drawSprite(canvas.getContext('2d'), c, 0, 0, 'down', {
          ...direction,
          anim: 'idle',
          frame: 0,
          palette,
        })
        return h(
          'button',
          {
            class: 'preset-card',
            type: 'button',
            'aria-pressed': String(c.id === active.id),
            onclick: () => store.set('characters.active', c.id),
          },
          canvas,
          h('span', {}, c.name),
        )
      }),
    )

    layersBox.replaceChildren(
      layerRow(
        'Body',
        seg(BODY_SHAPES, active.body, (v) => patchChar(active.id, { body: v })),
      ),
      layerRow(
        'Skin',
        h(
          'div',
          { class: 'swatches' },
          ['skin-1', 'skin-2', 'skin-3', 'skin-4', 'skin-5'].map((id) =>
            h('button', {
              class: 'swatch-btn',
              type: 'button',
              title: id,
              'aria-label': id,
              'aria-pressed': String(active.skin === id),
              style: `background:${palette[id]}`,
              onclick: () => patchChar(active.id, { skin: id }),
            }),
          ),
        ),
      ),
      layerRow(
        'Hair',
        h(
          'div',
          { class: 'layer-body' },
          seg(HAIR_STYLES, active.hairStyle, (v) => patchChar(active.id, { hairStyle: v })),
          h(
            'div',
            { class: 'pickers' },
            colourPicker('Colour', active.hair, (v) => patchChar(active.id, { hair: v })),
          ),
        ),
      ),
      layerRow(
        'Eyes',
        seg(EYE_STYLES, active.eyes, (v) => patchChar(active.id, { eyes: v })),
      ),
      layerRow(
        'Outfit',
        h(
          'div',
          { class: 'layer-body' },
          seg(OUTFIT_STYLES, active.outfit.style, (v) =>
            patchChar(active.id, { outfit: { style: v } }),
          ),
          h(
            'div',
            { class: 'pickers' },
            colourPicker('Top', active.outfit.top, (v) =>
              patchChar(active.id, { outfit: { top: v } }),
            ),
            colourPicker('Accent', active.outfit.accent, (v) =>
              patchChar(active.id, { outfit: { accent: v } }),
            ),
            colourPicker('Bottom', active.outfit.bottom, (v) =>
              patchChar(active.id, { outfit: { bottom: v } }),
            ),
            colourPicker('Shoes', active.outfit.shoes, (v) =>
              patchChar(active.id, { outfit: { shoes: v } }),
            ),
          ),
        ),
      ),
      layerRow(
        'Prop',
        h(
          'div',
          { class: 'layer-body' },
          seg(PROPS, active.prop, (v) => patchChar(active.id, { prop: v })),
          active.prop === 'none'
            ? null
            : h(
                'div',
                { class: 'pickers' },
                colourPicker('Base', active.propColor, (v) =>
                  patchChar(active.id, { propColor: v }),
                ),
                colourPicker('Accent', active.propAccent, (v) =>
                  patchChar(active.id, { propAccent: v }),
                ),
              ),
        ),
      ),
    )

    const optCard = (key, option, preview) => {
      const canvas = pixelCanvas(FRAME_W, FRAME_H, 3)
      drawSprite(canvas.getContext('2d'), active, 0, 0, 'down', {
        ...preview,
        anim: 'idle',
        frame: 0,
        palette,
      })
      return h(
        'button',
        {
          class: 'opt-card',
          type: 'button',
          'aria-selected': String(direction[key] === option.id),
          onclick: () => setDirection({ [key]: option.id }),
        },
        h('div', { class: 'mini-stage' }, canvas),
        option.label,
      )
    }
    optRows.replaceChildren(
      h(
        'div',
        { class: 'opt-row' },
        h('span', { class: 'label' }, 'Proportion'),
        h(
          'div',
          { class: 'opt-cards' },
          PROPORTIONS.map((o) => optCard('proportion', o, { ...direction, proportion: o.id })),
        ),
      ),
      h(
        'div',
        { class: 'opt-row' },
        h('span', { class: 'label' }, 'Outline'),
        h(
          'div',
          { class: 'opt-cards' },
          OUTLINES.map((o) => optCard('outline', o, { ...direction, outline: o.id })),
        ),
      ),
      h(
        'div',
        { class: 'opt-row' },
        h('span', { class: 'label' }, 'Shading'),
        h(
          'div',
          { class: 'opt-cards' },
          SHADING.map((o) => optCard('shading', o, { ...direction, shading: o.id })),
        ),
      ),
    )

    lineupNames.replaceChildren(
      ...castList.map((c) =>
        h(
          'button',
          {
            type: 'button',
            'aria-pressed': String(c.id === active.id),
            onclick: () => store.set('characters.active', c.id),
          },
          c.name,
        ),
      ),
    )

    portraitCards.replaceChildren(
      ...PORTRAITS.map((o) => {
        const spec = PORTRAIT_SPEC[o.id] ?? PORTRAIT_SPEC.bust
        const previewScale = o.id === 'off' ? 3 : o.id === 'bust' ? 3 : 2
        const canvas = pixelCanvas(spec.w, spec.h, previewScale)
        drawPortrait(canvas.getContext('2d'), active, 'down', direction, o.id, palette, false)
        return h(
          'button',
          {
            class: 'opt-card portrait-card',
            type: 'button',
            'aria-selected': String(o.id === portraitMode),
            onclick: () => store.set('characters.portrait', o.id),
          },
          h('div', { class: 'mini-stage' }, canvas),
          o.label,
        )
      }),
    )
    const spec = PORTRAIT_SPEC[portraitMode] ?? PORTRAIT_SPEC.bust
    if (portraitCanvas.width !== spec.w) portraitCanvas.width = spec.w
    if (portraitCanvas.height !== spec.h) portraitCanvas.height = spec.h
    portraitCanvas.style.width = `${spec.w * spec.scale}px`
    portraitCanvas.style.height = `${spec.h * spec.scale}px`

    drawSheet(sheetCanvas.getContext('2d'), active, direction, anim, dir, palette)
    drawPortrait(
      portraitCanvas.getContext('2d'),
      active,
      dir,
      direction,
      portraitMode,
      palette,
      false,
    )
  }

  function pinStage() {
    const active = activeChar()
    const direction = getDirection()
    const { anim, dir } = getAnim()
    const palette = bandColors()
    const frame = 0
    const thumb = makeThumb(STAGE_SIZE, STAGE_SIZE, 4, (ctx) =>
      drawStage(ctx, active, dir, { ...direction, anim, frame, palette }, palette),
    )
    pin({
      section: 'characters',
      title: `${active.name} · ${labelOf(PROPORTIONS, direction.proportion)} · ${labelOf(OUTLINES, direction.outline)}`,
      note: `${labelOf(HAIR_STYLES, active.hairStyle)} hair, ${labelOf(OUTFIT_STYLES, active.outfit.style)}, ${labelOf(PROPS, active.prop)} tool; ${labelOf(SHADING, direction.shading)} shading. Skin ${active.skin}, hair ${active.hair}, top ${active.outfit.top}, accent ${active.outfit.accent}, bottom ${active.outfit.bottom}, shoes ${active.outfit.shoes}.`,
      thumb,
    })
  }

  function pinLineup() {
    const direction = getDirection()
    const palette = bandColors()
    const castList = resolveCast()
    const thumb = makeThumb(LINEUP_W, LINEUP_H, 3, (ctx) =>
      drawLineup(ctx, castList, direction, 0, palette),
    )
    pin({
      section: 'characters',
      title: `Cast lineup · ${labelOf(PROPORTIONS, direction.proportion)} · ${labelOf(OUTLINES, direction.outline)}`,
      note: `${labelOf(SHADING, direction.shading)} shading; cast: ${castList.map((c) => c.name).join(', ')}.`,
      thumb,
    })
  }

  function pinPortrait() {
    const active = activeChar()
    const direction = getDirection()
    const palette = bandColors()
    const mode = getPortrait()
    const spec = PORTRAIT_SPEC[mode] ?? PORTRAIT_SPEC.bust
    const thumb = makeThumb(spec.w, spec.h, 4, (ctx) =>
      drawPortrait(ctx, active, 'down', direction, mode, palette, false),
    )
    pin({
      section: 'characters',
      title: `${active.name} portrait · ${labelOf(PORTRAITS, mode)}`,
      note: `${labelOf(PROPORTIONS, direction.proportion)} proportion, ${labelOf(OUTLINES, direction.outline)} outline, ${labelOf(SHADING, direction.shading)} shading.`,
      thumb,
    })
  }

  const unsubscribe = store.subscribe((key) => {
    if (key === '*' || key.startsWith('characters.') || key.startsWith('palette.')) sync()
  })

  sync()

  const loop = (time) => {
    if (disposed) return
    raf = requestAnimationFrame(loop)
    if (time - lastDraw < 70) return
    lastDraw = time
    const palette = bandColors()
    const direction = getDirection()
    const active = activeChar()
    const castList = resolveCast()
    const { anim, dir } = getAnim()
    const elapsed = time / 1000
    const fps = ANIM_FPS[anim] ?? 6
    const count = ANIMS[anim] ?? 1
    const frame = Math.floor(elapsed * fps) % count
    drawStage(
      stageCanvas.getContext('2d'),
      active,
      dir,
      { ...direction, anim, frame, palette },
      palette,
    )
    const walkFrame = Math.floor(elapsed * ANIM_FPS.walk) % ANIMS.walk
    drawLineup(lineupCanvas.getContext('2d'), castList, direction, walkFrame, palette)
    const portraitMode = getPortrait()
    const talkOpen = Math.floor(elapsed * 2) % 2 === 0
    drawPortrait(
      portraitCanvas.getContext('2d'),
      active,
      dir,
      direction,
      portraitMode,
      palette,
      talkOpen,
    )
  }
  raf = requestAnimationFrame(loop)

  return () => {
    disposed = true
    cancelAnimationFrame(raf)
    unsubscribe()
  }
}

export function summary() {
  const direction = getDirection()
  const castList = resolveCast()
  const active = activeChar()
  const mode = getPortrait()
  const outlineText =
    direction.outline === 'selective'
      ? 'selective outline (shadow edges only)'
      : `${labelOf(OUTLINES, direction.outline).toLowerCase()} outline`
  const shadingText = direction.shading === 'flat' ? 'flat shading' : 'one warm shadow step'
  const lines = [
    '### Characters',
    `- Sprites: 16 × 24 on 16 × 16 tiles; ${labelOf(PROPORTIONS, direction.proportion).toLowerCase()} proportion, ${outlineText}, ${shadingText}; every colour is a palette id.`,
    '- Animation: walk 4 frames per direction (4 directions), talk 2, idle breathing 2, bow 4.',
    `- Portrait: ${labelOf(PORTRAITS, mode)}.`,
    `- Cast: ${castList
      .map(
        (c) =>
          `${c.name} (${labelOf(HAIR_STYLES, c.hairStyle)} hair, ${labelOf(OUTFIT_STYLES, c.outfit.style)}, ${labelOf(PROPS, c.prop)})`,
      )
      .join('; ')}.`,
    `- Active: **${active.name}** (${active.role}): ${labelOf(BODY_SHAPES, active.body)} build, ${active.eyes} eyes, skin ${active.skin}, hair ${active.hair}, top ${active.outfit.top}, accent ${active.outfit.accent}, bottom ${active.outfit.bottom}, shoes ${active.outfit.shoes}, prop ${labelOf(PROPS, active.prop)} (${active.propColor}/${active.propAccent}).`,
  ]
  return lines.join('\n')
}
