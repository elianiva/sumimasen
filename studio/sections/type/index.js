// The Type tab: compares fonts, edits role assignments in `type.roles`, previews the Level script
// rules, pins a variation to the Board, and exports a summary for the direction brief.

import { store, pin } from '../../core/store.js'
import { bandColors } from '../../core/palette.js'
import { h } from '../../core/pixel.js'
import {
  DEFAULT_PREVIEW,
  DEFAULT_ROLES,
  DEFAULT_SCRIPT,
  FONTS,
  FONT_BY_FAMILY,
  FONT_GROUPS,
  LEVELS,
  LEVEL_LABEL,
  LINES,
  PAIRINGS,
  ROLE_KEYS,
  ROLE_LABELS,
} from './fonts.js'
import { paintFontCard, paintScene, present } from './paint.js'

export const title = 'Type'

const clone = (value) => structuredClone(value)

const fontShortName = (family) => {
  const font = FONT_BY_FAMILY.get(family)
  if (font) return font.name
  return String(family).split(',')[0].replaceAll('"', '').trim()
}

const getRoles = () => {
  const saved = store.get('type.roles') ?? {}
  const roles = {}
  for (const key of ROLE_KEYS) {
    const fallback = DEFAULT_ROLES[key]
    const entry = saved[key] ?? {}
    const size = Number(entry.size)
    const weight = Number(entry.weight)
    roles[key] = {
      family: typeof entry.family === 'string' && entry.family ? entry.family : fallback.family,
      size: Number.isFinite(size) ? Math.max(5, Math.min(28, Math.round(size))) : fallback.size,
      weight: Number.isFinite(weight) && weight > 0 ? weight : fallback.weight,
    }
  }
  return roles
}

const getScript = () => {
  const saved = store.get('type.script') ?? {}
  const level = LEVELS.some((entry) => entry.id === saved.level)
    ? saved.level
    : DEFAULT_SCRIPT.level
  const furiganaSize = [4, 5, 6, 7, 8].includes(Number(saved.furiganaSize))
    ? Number(saved.furiganaSize)
    : DEFAULT_SCRIPT.furiganaSize
  const placement = ['above', 'below', 'after'].includes(saved.placement)
    ? saved.placement
    : DEFAULT_SCRIPT.placement
  return { level, furiganaSize, placement }
}

const getPreview = () => {
  const saved = store.get('type.preview') ?? {}
  const scale = [1, 2, 3].includes(Number(saved.scale))
    ? Number(saved.scale)
    : DEFAULT_PREVIEW.scale
  const snap = typeof saved.snap === 'boolean' ? saved.snap : DEFAULT_PREVIEW.snap
  return { scale, snap }
}

const sameRoles = (a, b) =>
  ROLE_KEYS.every(
    (key) =>
      a[key] &&
      b[key] &&
      a[key].family === b[key].family &&
      Number(a[key].size) === Number(b[key].size) &&
      Number(a[key].weight) === Number(b[key].weight),
  )

const activePairing = (roles) => PAIRINGS.find((pairing) => sameRoles(pairing.roles, roles))

const chooseWeight = (font, wanted) => {
  if (!font) return wanted
  if (font.weights.includes(wanted)) return wanted
  if (font.weights.includes(400)) return 400
  return font.weights.reduce(
    (best, weight) => (Math.abs(weight - wanted) < Math.abs(best - wanted) ? weight : best),
    font.weights[0],
  )
}

const sampleText = () => {
  const parts = []
  for (const segments of Object.values(LINES)) {
    for (const segment of segments) {
      parts.push(segment.t)
      if (segment.r) parts.push(segment.r)
    }
  }
  parts.push(
    'コーポさくら燃えるゴミもえるゴミ田中さんたなかさんすみませんどこですか？ああ、神社後ろ黄色いたてものですよ。よろしくお願いします引っ越してきました転入届を書いてくださいお世話になります坂下町住みやすいところです0123456789:ー。つづけるもちものやめる',
  )
  return [...new Set(parts.join(''))].join('')
}

const loadFonts = () => {
  if (!document.fonts) return Promise.resolve()
  const text = sampleText()
  const jobs = []
  for (const font of FONTS) {
    for (const weight of font.weights) {
      const spec = `${weight} 16px ${font.family}`
      jobs.push(document.fonts.load(spec, text).catch(() => []))
    }
  }
  return Promise.all(jobs)
    .then(() => document.fonts.ready)
    .catch(() => {})
}

const ensureStyle = () => {
  const href = new URL('./type.css', import.meta.url).href
  if ([...document.querySelectorAll('link[rel="stylesheet"]')].some((link) => link.href === href)) {
    return
  }
  document.head.append(h('link', { rel: 'stylesheet', href }))
}

const initializeStore = () => {
  if (!store.get('type.roles')) store.set('type.roles', clone(DEFAULT_ROLES))
  if (!store.get('type.script')) store.set('type.script', clone(DEFAULT_SCRIPT))
  if (!store.get('type.preview')) store.set('type.preview', clone(DEFAULT_PREVIEW))
}

initializeStore()

const GROUP_LABEL = Object.fromEntries(FONT_GROUPS.map((group) => [group.kind, group.label]))

const fontTag = (font) => {
  if (font.kind === 'jp-pixel') return `JP pixel · ${font.sample.dialogue}px`
  if (font.kind === 'latin-pixel') return `Latin pixel · ${font.weights.join('/')}`
  return `${GROUP_LABEL[font.kind]} · ${font.weights.join('/')}`
}

export const summary = () => {
  const roles = getRoles()
  const script = getScript()
  const pairing = activePairing(roles)
  const lines = ['## Type', `- Pairing: ${pairing ? pairing.name : 'Custom'}`]
  for (const key of ROLE_KEYS) {
    const entry = roles[key]
    lines.push(
      `- ${ROLE_LABELS[key]}: ${fontShortName(entry.family)} ${entry.size}px / ${entry.weight}`,
    )
  }
  lines.push(
    `- Script: ${LEVEL_LABEL[script.level] ?? script.level}, furigana ${script.furiganaSize}px ${script.placement}`,
  )
  return lines.join('\n')
}

export const mount = (root) => {
  ensureStyle()
  initializeStore()

  let disposed = false
  let raf = 0
  let pinTimer = 0
  let gameInternal = null

  const roleControls = new Map()
  const pairingButtons = new Map()
  const levelButtons = new Map()
  const scaleButtons = new Map()
  const cardCanvases = new Map()

  const setRoles = (roles) => store.set('type.roles', roles)
  const patchRole = (key, patch) => {
    const roles = getRoles()
    roles[key] = { ...roles[key], ...patch }
    setRoles(roles)
  }
  const setScript = (patch) => store.set('type.script', { ...getScript(), ...patch })
  const setPreview = (patch) => store.set('type.preview', { ...getPreview(), ...patch })

  // Preview panel.
  const gameDisplay = h('canvas', { 'aria-label': 'Game screen preview at 480 by 270' })
  const previewPanel = h(
    'section',
    { class: 'panel type-preview' },
    h('div', { class: 'stage' }, gameDisplay),
  )

  // Preview controls in the header.
  const scaleChips = [1, 2, 3].map((scale) => {
    const button = h(
      'button',
      {
        class: 'chip',
        type: 'button',
        'aria-pressed': 'false',
        onclick: () => setPreview({ scale }),
      },
      `${scale}×`,
    )
    scaleButtons.set(scale, button)
    return button
  })
  const snapButton = h(
    'button',
    {
      class: 'chip',
      type: 'button',
      'aria-pressed': 'false',
      onclick: () => setPreview({ snap: !getPreview().snap }),
    },
    'Snap alpha',
  )
  const pinButton = h(
    'button',
    {
      class: 'primary',
      type: 'button',
      onclick: () => {
        if (!gameInternal) return
        const roles = getRoles()
        const script = getScript()
        const pairing = activePairing(roles)
        const entry = (key) =>
          `${fontShortName(roles[key].family)} ${roles[key].size}px/${roles[key].weight}`
        pin({
          section: 'type',
          title: `${pairing ? pairing.name : `Custom · ${fontShortName(roles.dialogue.family)} ${roles.dialogue.size}px`} · ${LEVEL_LABEL[script.level]}`,
          note: `UI ${entry('ui')} · Dialogue ${entry('dialogue')} · Sign ${entry('sign')} · Nameplate ${entry('nameplate')} · HUD ${entry('hud')} · ${LEVEL_LABEL[script.level]} furigana ${script.furiganaSize}px ${script.placement}`,
          thumb: gameInternal.toDataURL('image/png'),
        })
        pinButton.textContent = 'Pinned'
        clearTimeout(pinTimer)
        pinTimer = setTimeout(() => {
          if (!disposed) pinButton.textContent = 'Pin to Board'
        }, 1200)
      },
    },
    'Pin to Board',
  )

  const header = h(
    'header',
    { class: 'section-head' },
    h('h1', {}, 'Type'),
    h(
      'div',
      { class: 'row type-head-controls' },
      h('div', { class: 'type-control-group' }, h('span', { class: 'label' }, 'Scale'), scaleChips),
      snapButton,
      pinButton,
    ),
  )

  // Pairings panel.
  const pairingsPanel = h(
    'section',
    { class: 'panel' },
    h('h2', {}, 'Pairings'),
    h(
      'div',
      { class: 'type-pairings' },
      PAIRINGS.map((pairing) => {
        const name = h('span', { class: 'type-pairing-name' }, pairing.name)
        const sample = h('span', { class: 'type-pairing-sample' }, 'コーポさくら')
        sample.style.fontFamily = pairing.roles.dialogue.family
        sample.style.fontWeight = String(pairing.roles.dialogue.weight)
        const clock = h('span', { class: 'type-pairing-clock' }, '14:00')
        clock.style.fontFamily = pairing.roles.hud.family
        clock.style.fontWeight = String(pairing.roles.hud.weight)
        sample.append(clock)
        const button = h(
          'button',
          {
            class: 'type-pairing',
            type: 'button',
            'aria-pressed': 'false',
            onclick: () => setRoles(clone(pairing.roles)),
          },
          name,
          sample,
        )
        pairingButtons.set(pairing.id, button)
        return button
      }),
    ),
  )

  // Roles panel.
  const roleRows = ROLE_KEYS.map((key) => {
    const label = ROLE_LABELS[key]
    const familySelect = h('select', { 'aria-label': `${label} font` })
    for (const group of FONT_GROUPS) {
      const groupFonts = FONTS.filter((font) => font.kind === group.kind)
      familySelect.append(
        h(
          'optgroup',
          { label: group.label },
          groupFonts.map((font) => h('option', { value: font.family }, font.name)),
        ),
      )
    }
    const sizeInput = h('input', {
      type: 'number',
      min: '5',
      max: '28',
      step: '1',
      'aria-label': `${label} size in art pixels`,
    })
    const weightSelect = h('select', { 'aria-label': `${label} weight` })
    familySelect.addEventListener('change', () => {
      const font = FONT_BY_FAMILY.get(familySelect.value)
      patchRole(key, {
        family: familySelect.value,
        weight: chooseWeight(font, Number(weightSelect.value)),
      })
    })
    sizeInput.addEventListener('input', () => {
      const raw = sizeInput.value.trim()
      const value = Number(raw)
      if (raw !== '' && Number.isInteger(value) && value >= 5 && value <= 28) {
        patchRole(key, { size: value })
      }
    })
    sizeInput.addEventListener('change', () => {
      const raw = sizeInput.value.trim()
      const value = Number(raw)
      const current = getRoles()[key].size
      const next =
        raw !== '' && Number.isFinite(value)
          ? Math.max(5, Math.min(28, Math.round(value)))
          : current
      patchRole(key, { size: next })
      syncControls()
    })
    weightSelect.addEventListener('change', () => {
      patchRole(key, { weight: Number(weightSelect.value) })
    })
    roleControls.set(key, { familySelect, sizeInput, weightSelect })
    return h(
      'div',
      { class: 'type-role' },
      h('span', { class: 'label' }, label),
      familySelect,
      sizeInput,
      weightSelect,
    )
  })
  const rolesPanel = h(
    'section',
    { class: 'panel' },
    h('h2', {}, 'Roles'),
    h('div', { class: 'stack' }, roleRows),
  )

  // Script panel.
  const levelChips = LEVELS.map((level) => {
    const button = h(
      'button',
      {
        class: 'chip',
        type: 'button',
        'aria-pressed': 'false',
        onclick: () => setScript({ level: level.id }),
      },
      level.label,
    )
    levelButtons.set(level.id, button)
    return button
  })
  const furiganaSizeSelect = h(
    'select',
    {
      'aria-label': 'Furigana size in art pixels',
      onchange: () => setScript({ furiganaSize: Number(furiganaSizeSelect.value) }),
    },
    [4, 5, 6, 7, 8].map((size) => h('option', { value: String(size) }, `${size}px`)),
  )
  const placementSelect = h(
    'select',
    {
      'aria-label': 'Furigana placement',
      onchange: () => setScript({ placement: placementSelect.value }),
    },
    [
      ['above', 'Above'],
      ['below', 'Below'],
      ['after', 'After'],
    ].map(([value, label]) => h('option', { value }, label)),
  )
  const scriptPanel = h(
    'section',
    { class: 'panel type-script-panel' },
    h('h2', {}, 'Script'),
    h(
      'div',
      { class: 'stack' },
      h('div', { class: 'type-levels' }, levelChips),
      h(
        'div',
        { class: 'type-script-row' },
        h('span', { class: 'label' }, 'Furigana'),
        furiganaSizeSelect,
      ),
      h(
        'div',
        { class: 'type-script-row' },
        h('span', { class: 'label' }, 'Placement'),
        placementSelect,
      ),
    ),
  )

  const controls = h('div', { class: 'type-controls' }, pairingsPanel, rolesPanel, scriptPanel)

  // Font comparison panel.
  const fontSections = FONT_GROUPS.map((group) => {
    const grid = h(
      'div',
      { class: 'type-font-grid' },
      FONTS.filter((font) => font.kind === group.kind).map((font) => {
        const canvas = h('canvas', { 'aria-label': `${font.name} game line samples` })
        cardCanvases.set(font.id, canvas)
        return h(
          'article',
          { class: 'type-font' },
          h(
            'div',
            { class: 'type-font-head' },
            h('strong', {}, font.name),
            h('span', { class: 'type-font-tag' }, fontTag(font)),
          ),
          canvas,
        )
      }),
    )
    return h('div', { class: 'type-font-group' }, h('h3', {}, group.label), grid)
  })
  const fontsPanel = h(
    'section',
    { class: 'panel' },
    h('h2', {}, 'Fonts'),
    h('div', { class: 'stack' }, fontSections),
  )

  const container = h('div', { class: 'type-tab' }, header, previewPanel, controls, fontsPanel)
  root.append(container)

  const syncControls = () => {
    const roles = getRoles()
    const script = getScript()
    const preview = getPreview()
    const pairing = activePairing(roles)

    for (const key of ROLE_KEYS) {
      const entry = roles[key]
      const { familySelect, sizeInput, weightSelect } = roleControls.get(key)
      if (![...familySelect.options].some((option) => option.value === entry.family)) {
        familySelect.append(h('option', { value: entry.family }, entry.family))
      }
      familySelect.value = entry.family
      const font = FONT_BY_FAMILY.get(entry.family)
      const weights = font ? [...font.weights] : [400, 700]
      if (!weights.includes(Number(entry.weight))) weights.push(Number(entry.weight))
      const weightKey = weights.join(',')
      if (weightSelect.dataset.weights !== weightKey) {
        weightSelect.replaceChildren(
          ...weights.map((weight) => h('option', { value: String(weight) }, String(weight))),
        )
        weightSelect.dataset.weights = weightKey
      }
      weightSelect.value = String(entry.weight)
      if (document.activeElement !== sizeInput || sizeInput.value === '') {
        sizeInput.value = String(entry.size)
      }
    }

    for (const [id, button] of pairingButtons) {
      button.setAttribute('aria-pressed', String(pairing?.id === id))
    }
    for (const [id, button] of levelButtons) {
      button.setAttribute('aria-pressed', String(script.level === id))
    }
    furiganaSizeSelect.value = String(script.furiganaSize)
    placementSelect.value = script.placement
    for (const [scale, button] of scaleButtons) {
      button.setAttribute('aria-pressed', String(preview.scale === scale))
    }
    snapButton.setAttribute('aria-pressed', String(preview.snap))
  }

  const draw = () => {
    if (disposed) return
    const palette = bandColors()
    const band = store.get('palette.band', 'day')
    const roles = getRoles()
    const script = getScript()
    const preview = getPreview()

    gameInternal = paintScene({ palette, roles, script, band, snap: preview.snap })
    present(gameInternal, gameDisplay, preview.scale)

    for (const font of FONTS) {
      const display = cardCanvases.get(font.id)
      const internal = paintFontCard(font, palette, preview.snap)
      present(internal, display, 2)
    }
  }

  const scheduleDraw = () => {
    if (disposed) return
    if (raf) cancelAnimationFrame(raf)
    raf = requestAnimationFrame(() => {
      raf = 0
      draw()
    })
  }

  const onFontsLoaded = () => scheduleDraw()
  document.fonts?.addEventListener('loadingdone', onFontsLoaded)
  const onWindowLoad = () => {
    scheduleDraw()
    loadFonts().then(scheduleDraw)
  }
  window.addEventListener('load', onWindowLoad)

  const unsubscribe = store.subscribe((key) => {
    if (disposed) return
    if (key === 'palette.band' || key === 'palette.ramps') {
      scheduleDraw()
      return
    }
    if (key === 'type.roles' || key === 'type.script' || key === 'type.preview' || key === '*') {
      syncControls()
      scheduleDraw()
    }
  })

  syncControls()
  scheduleDraw()
  loadFonts().then(scheduleDraw)
  document.fonts?.ready.then(scheduleDraw)

  return () => {
    disposed = true
    if (raf) cancelAnimationFrame(raf)
    clearTimeout(pinTimer)
    unsubscribe()
    document.fonts?.removeEventListener('loadingdone', onFontsLoaded)
    window.removeEventListener('load', onWindowLoad)
  }
}
