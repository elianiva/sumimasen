// The UI tab: style presets, shared frame knobs, palette pickers, the 480 x 270 mock screen,
// the element sheet, board pins, and the direction brief summary.

import { bandColors, RAMP_NAMES, STEPS } from '../../core/palette.js'
import { h, pixelCanvas } from '../../core/pixel.js'
import { pin, store } from '../../core/store.js'
import {
  COLOR_KNOBS,
  SCREEN_LABELS,
  SCREEN_MODES,
  STYLES,
  STYLE_ORDER,
  SUBTITLE_LABELS,
  SUBTITLE_MODES,
  applyStyle,
  knobsSummary,
  presetTheme,
  readFonts,
  readTheme,
} from './theme.js'
import { fitScale, hash2, paintFrame, rect } from './paint.js'
import * as E from './elements.js'
import { EMOTES } from './sprites.js'
import { SCREEN_H, SCREEN_W, buildMenuCanvas, buildTownScene } from './scene.js'

export const title = 'UI'

export const summary = () => {
  const theme = readTheme()
  return [
    '## UI',
    `- Frame style: **${theme.name}**`,
    `- Shape: corner radius ${theme.corner} px, padding ${theme.padding} px, shadow ${theme.shadow} px`,
    `- Colours: border \`${theme.border}\`, fill \`${theme.fill}\`, text \`${theme.text}\`, accent \`${theme.accent}\`, shadow \`${theme.shadowColor}\``,
    `- Subtitle mode: ${SUBTITLE_LABELS[theme.subtitles]}`,
  ].join('\n')
}

const SHEET_CARDS = [
  {
    id: 'subtitles-npc',
    label: 'Subtitles · NPC',
    draw: (ctx, theme, fonts, pal) => E.drawBubbleSheet(ctx, theme, fonts, pal),
  },
  {
    id: 'subtitles-both',
    label: 'Subtitles · Both',
    draw: (ctx, theme, fonts, pal) => E.drawBothBubblesSheet(ctx, theme, fonts, pal),
  },
  {
    id: 'nameplate',
    label: 'Nameplate',
    draw: (ctx, theme, fonts, pal) => {
      const layout = E.nameplateLayout(fonts, theme)
      E.drawNameplate(ctx, 0, 0, layout, theme, pal)
      return { w: layout.totalW, h: layout.totalH }
    },
  },
  { id: 'emotes', label: 'Emotes · 12×12', wide: true, emotes: true },
  {
    id: 'clock',
    label: 'Clock',
    draw: (ctx, theme, fonts, pal, band) => {
      const layout = E.clockLayout(fonts, theme, band)
      E.drawClock(ctx, 0, 0, layout, theme, pal)
      return { w: layout.totalW, h: layout.totalH }
    },
  },
  { id: 'ring', label: 'Listening ring', ring: true },
  {
    id: 'bag',
    label: 'Bag',
    draw: (ctx, theme, fonts, pal) => {
      const layout = E.bagLayout(theme)
      E.drawBag(ctx, 0, 0, layout, theme, pal)
      return { w: layout.totalW, h: layout.totalH }
    },
  },
  {
    id: 'sign',
    label: 'Sign plate',
    draw: (ctx, theme, fonts, pal) => {
      const layout = E.signLayout(fonts, theme)
      E.drawSign(ctx, 0, 0, layout, theme, pal)
      return { w: layout.totalW, h: layout.totalH }
    },
  },
  {
    id: 'menu',
    label: 'Menu panel',
    draw: (ctx, theme, fonts, pal) => {
      const layout = E.menuLayout(fonts, theme)
      E.drawMenu(ctx, 0, 0, layout, theme, pal)
      return { w: layout.totalW, h: layout.totalH }
    },
  },
  { id: 'phone', label: 'Phone · みき', wide: true, phone: true },
]

const buildSheetElement = (draw, theme, fonts, pal, band) => {
  const scratch = document.createElement('canvas')
  scratch.width = 640
  scratch.height = 640
  const sctx = scratch.getContext('2d')
  sctx.imageSmoothingEnabled = false
  const box = draw(sctx, theme, fonts, pal, band)
  const w = Math.max(1, Math.ceil(box.w))
  const h = Math.max(1, Math.ceil(box.h))
  const scale = fitScale(w, h, 380, 340)
  const canvas = pixelCanvas(w, h, scale)
  const ctx = canvas.getContext('2d')
  ctx.imageSmoothingEnabled = false
  ctx.drawImage(scratch, 0, 0, w, h, 0, 0, w, h)
  return { canvas, scale, w, h }
}

const drawRingTile = (ctx, theme, pal, t) => {
  const { w, h } = E.RING_CANVAS
  ctx.clearRect(0, 0, w, h)
  rect(ctx, 0, 0, w, h, 'ink-5', pal)
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const band = Math.floor(y / 8)
      const seam = y % 8 === 0 || (x + (band % 2) * 8) % 16 === 0
      if (seam) rect(ctx, x, y, 1, 1, 'ink-4', pal)
      else if (hash2(x, y, 5) < 0.04) rect(ctx, x, y, 1, 1, 'ink-4', pal)
    }
  }
  E.drawListeningRing(ctx, 28, 16, t, theme, pal, { base: 7, grow: 8 })
}

export const mount = (root) => {
  let alive = true
  let dirty = true
  let rafId = 0
  let unsubscribe = null
  const timers = new Set()
  const abort = new AbortController()
  const signal = abort.signal

  let link = document.getElementById('ui-section-css')
  let ownsLink = false
  if (!link) {
    link = document.createElement('link')
    link.id = 'ui-section-css'
    link.rel = 'stylesheet'
    link.href = new URL('./ui.css', import.meta.url).href
    document.head.append(link)
    ownsLink = true
  }

  const flash = (button) => {
    if (!button.dataset.label) button.dataset.label = button.textContent
    button.textContent = 'Pinned'
    const id = setTimeout(() => {
      if (alive) button.textContent = button.dataset.label
      timers.delete(id)
    }, 1100)
    timers.add(id)
  }

  // -- Frame style cards ------------------------------------------------------

  const styleGrid = h('div', { class: 'ui-style-grid' })
  const styleCards = STYLE_ORDER.map((id) => {
    const canvas = pixelCanvas(52, 28, 2)
    const button = h(
      'button',
      {
        type: 'button',
        class: 'ui-style',
        'aria-pressed': 'false',
        onclick: () => applyStyle(id),
      },
      canvas,
      h('span', {}, STYLES[id].name),
    )
    styleGrid.append(button)
    return { id, button, canvas, ctx: canvas.getContext('2d') }
  })

  // -- Shape sliders ----------------------------------------------------------

  const makeRange = (key, label, min, max) => {
    const input = h('input', {
      type: 'range',
      min: String(min),
      max: String(max),
      step: '1',
      'aria-label': label,
    })
    const out = h('output', {}, '0')
    input.addEventListener('input', () => store.set(`ui.${key}`, Number(input.value)))
    return {
      el: h('div', { class: 'ui-range' }, h('span', { class: 'label' }, label), input, out),
      input,
      out,
    }
  }
  const sliders = {
    corner: makeRange('corner', 'Corner', 0, 12),
    padding: makeRange('padding', 'Padding', 0, 12),
    shadow: makeRange('shadow', 'Shadow', 0, 8),
  }

  // -- Subtitle and view chips ------------------------------------------------

  const subtitleButtons = {}
  const subtitleRow = h(
    'div',
    { class: 'ui-chip-row' },
    ...SUBTITLE_MODES.map((mode) => {
      const button = h(
        'button',
        {
          type: 'button',
          class: 'chip',
          'aria-pressed': 'false',
          onclick: () => store.set('ui.subtitles', mode),
        },
        SUBTITLE_LABELS[mode],
      )
      subtitleButtons[mode] = button
      return button
    }),
  )

  const screenButtons = {}
  const screenRow = h(
    'div',
    { class: 'ui-chip-row' },
    ...SCREEN_MODES.map((mode) => {
      const button = h(
        'button',
        {
          type: 'button',
          class: 'chip',
          'aria-pressed': 'false',
          onclick: () => store.set('ui.screen', mode),
        },
        SCREEN_LABELS[mode],
      )
      screenButtons[mode] = button
      return button
    }),
  )

  // -- Colour pickers ---------------------------------------------------------

  const pickers = COLOR_KNOBS.map((knob) => {
    const idLabel = h('code', { class: 'ui-picker-id' }, '')
    const grid = h('div', { class: 'ui-swatches' })
    const swatches = []
    for (let step = 0; step < STEPS; step++) {
      for (const ramp of RAMP_NAMES) {
        const id = `${ramp}-${step}`
        const button = h('button', {
          type: 'button',
          class: 'ui-swatch',
          title: id,
          'aria-label': id,
          'aria-pressed': 'false',
          onclick: () => store.set(`ui.${knob.key}`, id),
        })
        grid.append(button)
        swatches.push({ el: button, id })
      }
    }
    const el = h(
      'div',
      { class: 'ui-picker' },
      h('div', { class: 'ui-picker-head' }, h('span', { class: 'label' }, knob.label), idLabel),
      grid,
    )
    return { key: knob.key, idLabel, swatches, el }
  })

  // -- Screen preview ---------------------------------------------------------

  const sceneCanvas = pixelCanvas(SCREEN_W, SCREEN_H, 2)
  const sceneCtx = sceneCanvas.getContext('2d')
  sceneCtx.imageSmoothingEnabled = false

  const pinScreenButton = h(
    'button',
    {
      type: 'button',
      class: 'primary ui-pin-screen',
      onclick: () => {
        const theme = readTheme()
        const extra =
          theme.screen === 'town' && theme.subtitles !== 'off'
            ? ` · ${SUBTITLE_LABELS[theme.subtitles]}`
            : ''
        pin({
          section: 'ui',
          title: `${theme.name} · ${SCREEN_LABELS[theme.screen]}${extra}`,
          note: `${knobsSummary(theme)} · subtitles ${theme.subtitles}`,
          thumb: sceneCanvas.toDataURL('image/png'),
        })
        flash(pinScreenButton)
      },
    },
    'Pin',
  )

  // -- Sheet cards ------------------------------------------------------------

  const ringSheetCanvas = pixelCanvas(E.RING_CANVAS.w, E.RING_CANVAS.h, 5)
  const ringSheetCtx = ringSheetCanvas.getContext('2d')
  ringSheetCtx.imageSmoothingEnabled = false

  const phoneSheetCanvas = pixelCanvas(SCREEN_W, SCREEN_H, 2)
  const phoneSheetCtx = phoneSheetCanvas.getContext('2d')
  phoneSheetCtx.imageSmoothingEnabled = false

  const sheetEntries = SHEET_CARDS.map((def) => {
    const host = h('div', { class: 'ui-canvas-host' })
    const pinButton = h(
      'button',
      {
        type: 'button',
        class: 'ui-pin-card',
        onclick: () => {
          const canvas = host.querySelector('canvas')
          if (!canvas) return
          const theme = readTheme()
          pin({
            section: 'ui',
            title: `${def.label} · ${theme.name}`,
            note: knobsSummary(theme),
            thumb: canvas.toDataURL('image/png'),
          })
          flash(pinButton)
        },
      },
      'Pin',
    )
    const card = h(
      'div',
      { class: `ui-card ui-card-${def.id}${def.wide ? ' ui-wide' : ''}` },
      h('div', { class: 'ui-card-head' }, h('span', { class: 'label' }, def.label), pinButton),
      h('div', { class: 'stage ui-stage' }, host),
    )
    return { def, host, pinButton, card }
  })

  // -- DOM assembly -----------------------------------------------------------

  const stackLeft = h(
    'div',
    { class: 'stack' },
    h('section', { class: 'panel stack' }, h('h2', {}, 'Frame'), styleGrid),
    h(
      'section',
      { class: 'panel stack' },
      h('h2', {}, 'Shape'),
      sliders.corner.el,
      sliders.padding.el,
      sliders.shadow.el,
    ),
    h(
      'section',
      { class: 'panel stack' },
      h('h2', {}, 'Options'),
      h('div', { class: 'ui-field' }, h('span', { class: 'label' }, 'Subtitles'), subtitleRow),
      h('div', { class: 'ui-field' }, h('span', { class: 'label' }, 'View'), screenRow),
    ),
  )

  const stackRight = h(
    'div',
    { class: 'stack' },
    h(
      'section',
      { class: 'panel ui-screen-panel' },
      h('div', { class: 'ui-panel-head' }, h('h2', {}, 'Screen'), pinScreenButton),
      h('div', { class: 'stage' }, sceneCanvas),
    ),
  )

  const colourPanel = h(
    'section',
    { class: 'panel' },
    h('h2', {}, 'Colour'),
    h('div', { class: 'ui-pickers' }, ...pickers.map((picker) => picker.el)),
  )

  const sheetPanel = h(
    'section',
    { class: 'panel' },
    h('h2', {}, 'Elements'),
    h('div', { class: 'ui-grid' }, ...sheetEntries.map((entry) => entry.card)),
  )

  root.append(
    h('div', { class: 'section-head' }, h('h1', {}, 'UI')),
    h(
      'div',
      { class: 'stack' },
      h('div', { class: 'split' }, stackLeft, stackRight),
      colourPanel,
      sheetPanel,
    ),
  )

  // -- Static caches and rebuild ---------------------------------------------

  let currentTheme = null
  let currentPal = null
  let townBase = null
  let townOverlay = null
  let menuStatic = null
  const phoneStatic = document.createElement('canvas')
  phoneStatic.width = SCREEN_W
  phoneStatic.height = SCREEN_H
  const phoneStaticCtx = phoneStatic.getContext('2d')
  phoneStaticCtx.imageSmoothingEnabled = false
  let phoneLay = null
  let ringPos = { x: 0, y: 0 }
  let fontSig = ''
  let lastPaletteSig = ''

  const ensureFonts = (fonts) => {
    const sig = Object.values(fonts)
      .map((role) => `${role.weight}:${role.size}:${role.family}`)
      .join('|')
    if (sig === fontSig) return
    fontSig = sig
    if (!document.fonts || typeof document.fonts.load !== 'function') return
    for (const role of Object.values(fonts)) {
      document.fonts
        .load(`${role.weight} 16px ${role.family}`, '住みませんあいうえおABC123')
        .then(() => {
          if (alive) dirty = true
        })
        .catch(() => {})
    }
  }

  const syncControls = (theme, pal) => {
    for (const card of styleCards) {
      card.button.setAttribute('aria-pressed', String(card.id === theme.style))
      const ctx = card.ctx
      ctx.clearRect(0, 0, 52, 28)
      const preset = presetTheme(card.id)
      const mini = { ...preset, padding: Math.min(preset.padding, 3) }
      paintFrame(ctx, 4, 2, 40, 16, mini, pal, {
        tail: { x: 20, width: 8, height: 4 },
        seed: 2,
      })
      const inset = mini.borderWidth + mini.padding
      const tx = 4 + inset + 2
      const ty = 2 + inset + 2
      rect(ctx, tx, ty, 10, 1, mini.text, pal, 0.9)
      rect(ctx, tx, ty + 3, 7, 1, mini.text, pal, 0.7)
      rect(ctx, tx, ty + 6, 9, 1, mini.accent, pal)
    }

    for (const [key, slider] of Object.entries(sliders)) {
      slider.input.value = String(theme[key])
      slider.out.textContent = String(theme[key])
    }

    for (const mode of SUBTITLE_MODES) {
      subtitleButtons[mode].setAttribute('aria-pressed', String(mode === theme.subtitles))
    }
    for (const mode of SCREEN_MODES) {
      screenButtons[mode].setAttribute('aria-pressed', String(mode === theme.screen))
    }

    const paletteSig = JSON.stringify(pal)
    const paletteChanged = paletteSig !== lastPaletteSig
    lastPaletteSig = paletteSig
    for (const picker of pickers) {
      const active = theme[picker.key]
      picker.idLabel.textContent = active
      for (const swatch of picker.swatches) {
        if (paletteChanged) swatch.el.style.backgroundColor = pal[swatch.id] ?? '#f0f'
        swatch.el.setAttribute('aria-pressed', String(swatch.id === active))
      }
    }
  }

  const updateSheet = (theme, fonts, pal, band) => {
    for (const entry of sheetEntries) {
      const { def, host } = entry
      host.replaceChildren()
      if (def.ring) {
        host.append(ringSheetCanvas)
        continue
      }
      if (def.phone) {
        host.append(phoneSheetCanvas)
        continue
      }
      if (def.emotes) {
        const layout = E.emoteStripLayout(theme)
        const scale = fitScale(layout.width, layout.height, 900, 220)
        const canvas = pixelCanvas(layout.width, layout.height, scale)
        const ctx = canvas.getContext('2d')
        ctx.imageSmoothingEnabled = false
        E.drawEmoteStrip(ctx, 0, 0, theme, pal)
        const labels = h(
          'div',
          { class: 'ui-emote-labels' },
          ...EMOTES.map((emote) => h('span', {}, emote.label)),
        )
        labels.style.gridTemplateColumns = `repeat(${EMOTES.length}, ${E.EMOTE_SIZE * scale}px)`
        labels.style.gap = `${layout.gap * scale}px`
        labels.style.width = `${layout.width * scale}px`
        host.append(canvas, labels)
        continue
      }
      const built = buildSheetElement(def.draw, theme, fonts, pal, band)
      host.append(built.canvas)
    }
  }

  const rebuild = () => {
    const theme = readTheme()
    const fonts = readFonts()
    const pal = bandColors()
    const band = store.get('palette.band', 'day')
    ensureFonts(fonts)
    syncControls(theme, pal)
    updateSheet(theme, fonts, pal, band)

    const town = buildTownScene(theme, fonts, pal, band, theme.subtitles)
    townBase = town.base
    townOverlay = town.overlay
    ringPos = town.ring
    menuStatic = buildMenuCanvas(town, theme, fonts, pal)
    phoneLay = E.phoneLayout(fonts, theme)
    phoneStaticCtx.clearRect(0, 0, SCREEN_W, SCREEN_H)
    E.drawPhoneStatic(phoneStaticCtx, phoneLay, theme, fonts, pal)

    currentTheme = theme
    currentPal = pal
  }

  // -- Animation --------------------------------------------------------------

  const frame = (now) => {
    if (!alive) return
    if (dirty) {
      dirty = false
      try {
        rebuild()
      } catch (error) {
        console.error('UI section rebuild failed', error)
      }
    }
    if (currentTheme && currentPal) {
      const theme = currentTheme
      const pal = currentPal
      const t = now / 1000

      sceneCtx.clearRect(0, 0, SCREEN_W, SCREEN_H)
      if (theme.screen === 'town') {
        if (townBase) sceneCtx.drawImage(townBase, 0, 0)
        E.drawListeningRing(sceneCtx, ringPos.x, ringPos.y, t, theme, pal)
        if (townOverlay) sceneCtx.drawImage(townOverlay, 0, 0)
      } else if (theme.screen === 'menu') {
        if (menuStatic) sceneCtx.drawImage(menuStatic, 0, 0)
      } else {
        sceneCtx.drawImage(phoneStatic, 0, 0)
        if (phoneLay) E.drawPhoneBars(sceneCtx, phoneLay, t, theme, pal)
      }

      drawRingTile(ringSheetCtx, theme, pal, t)

      phoneSheetCtx.clearRect(0, 0, SCREEN_W, SCREEN_H)
      phoneSheetCtx.drawImage(phoneStatic, 0, 0)
      if (phoneLay) E.drawPhoneBars(phoneSheetCtx, phoneLay, t, theme, pal)
    }
    rafId = requestAnimationFrame(frame)
  }

  unsubscribe = store.subscribe((key) => {
    if (
      key === '*' ||
      key.startsWith('ui.') ||
      key.startsWith('palette.') ||
      key.startsWith('type.')
    ) {
      dirty = true
    }
  })

  if (document.fonts) {
    document.fonts.addEventListener(
      'loadingdone',
      () => {
        dirty = true
      },
      { signal },
    )
    void document.fonts.ready.then(() => {
      if (alive) dirty = true
    })
  }

  rafId = requestAnimationFrame(frame)

  return () => {
    alive = false
    cancelAnimationFrame(rafId)
    unsubscribe?.()
    abort.abort()
    for (const id of timers) clearTimeout(id)
    timers.clear()
    if (ownsLink) link.remove()
  }
}
