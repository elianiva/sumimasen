// The game's UI elements, drawn as pixel art at the 480 x 270 internal resolution.
// Every element takes the shared theme (frame style + knobs), fonts from `type.roles`,
// and the current band palette, so changing any one of them repaints everything.

import {
  contrastId,
  drawRichLines,
  frameMask,
  distanceMap,
  isLight,
  measureCtx,
  measureRichLines,
  paintFrame,
  paintSprite,
  rect,
  shiftId,
} from './paint.js'
import { EMOTES, ITEM_BREAD, ITEM_KEY, ITEM_LETTER, MIKI_PORTRAIT } from './sprites.js'

export const NPC_LINES = [
  ['コーポさくらは'],
  [{ t: '神社', r: 'じんじゃ' }, 'の', { t: '後ろ', r: 'うしろ' }, 'だよ。'],
]

export const PLAYER_LINES = [['すみません。'], ['コーポさくらは'], ['どこですか。']]

export const NAMEPLATE_LINES = [[{ t: '田中', r: 'たなか' }, 'さん']]

export const SIGN_LINES = [[{ t: '神社', r: 'じんじゃ' }, ' →']]

export const PHONE_LINES = [
  ['コーポさくらは'],
  [{ t: '神社', r: 'じんじゃ' }, 'の', { t: '後ろ', r: 'うしろ' }, 'だよ。'],
  [{ t: '大家', r: 'おおや' }, 'さんに かぎを'],
  ['もらってね。'],
]

export const CLOCK_TIMES = {
  morning: '土 07:40',
  day: '土 14:20',
  evening: '土 17:50',
  night: '土 21:30',
}

export const MENU_TITLE = 'メニュー'
export const MENU_ITEMS = ['つづける', 'ことばちょう', 'せってい', 'タイトルへ']
export const MENU_SELECTED = 1
export const PHONE_BUTTONS = ['きく', 'とじる']
export const PHONE_NAME = 'みき'
export const PHONE_STATUS = '通話中'
export const PHONE_TIME = '02:14'

// -- Subtitle bubbles ----------------------------------------------------------

export const bubbleLayout = (lines, fonts, theme, opts = {}) => {
  const role = fonts[opts.role ?? 'dialogue']
  const measured = measureRichLines(measureCtx(), role, lines)
  const inset = theme.borderWidth + theme.padding
  const frameW = Math.max(opts.minW ?? 0, measured.width + inset * 2)
  const frameH = measured.height + inset * 2
  const tailH = opts.tail === false ? 0 : 6
  const shadow = opts.shadow ?? theme.shadow
  return {
    role,
    measured,
    inset,
    frameW,
    frameH,
    tailH,
    shadow,
    totalW: frameW + shadow,
    totalH: frameH + tailH + shadow,
  }
}

export const drawBubble = (ctx, x, y, layout, theme, fonts, pal, opts = {}) => {
  const tail =
    layout.tailH > 0
      ? {
          x: opts.tailX ?? Math.round(layout.frameW / 2),
          width: opts.tailWidth ?? 10,
          height: layout.tailH,
        }
      : null
  const frameOpts = { ...opts.frame }
  if (opts.variant === 'player') {
    const lightFill = isLight(pal[theme.fill] ?? '#ffffff')
    frameOpts.fill = shiftId(theme.fill, lightFill ? -1 : 1)
    frameOpts.border = theme.accent
  }
  paintFrame(ctx, x, y, layout.frameW, layout.frameH, theme, pal, {
    ...frameOpts,
    tail,
    shadow: opts.shadow ?? layout.shadow,
    seed: opts.seed ?? 3,
  })
  const color = pal[theme.text] ?? '#000000'
  drawRichLines(ctx, layout.measured, x + layout.inset, y + layout.inset, color, {
    align: opts.align ?? 'left',
    width: layout.frameW - layout.inset * 2,
  })
  return { w: layout.totalW, h: layout.totalH }
}

// -- Nameplate -----------------------------------------------------------------

export const nameplateLayout = (fonts, theme) => {
  const role = fonts.nameplate
  const measured = measureRichLines(measureCtx(), role, NAMEPLATE_LINES)
  const inset = theme.borderWidth + theme.padding
  const frameW = measured.width + inset * 2
  const frameH = measured.height + inset * 2
  const shadow = theme.shadow
  return {
    role,
    measured,
    inset,
    frameW,
    frameH,
    shadow,
    totalW: frameW + shadow,
    totalH: frameH + shadow,
  }
}

export const drawNameplate = (ctx, x, y, layout, theme, pal, opts = {}) => {
  paintFrame(ctx, x, y, layout.frameW, layout.frameH, theme, pal, {
    shadow: opts.shadow ?? theme.shadow,
    seed: 5,
  })
  drawRichLines(
    ctx,
    layout.measured,
    x + layout.inset,
    y + layout.inset,
    pal[theme.text] ?? '#000000',
    { align: 'center', width: layout.frameW - layout.inset * 2 },
  )
  return { w: layout.totalW, h: layout.totalH }
}

// -- Sign plate ----------------------------------------------------------------

export const signLayout = (fonts, theme) => {
  const role = fonts.sign
  const measured = measureRichLines(measureCtx(), role, SIGN_LINES)
  const inset = theme.borderWidth + theme.padding
  const frameW = Math.max(46, measured.width + inset * 2)
  const frameH = measured.height + inset * 2
  const postH = 12
  const shadow = theme.shadow
  return {
    role,
    measured,
    inset,
    frameW,
    frameH,
    postH,
    shadow,
    totalW: frameW + shadow,
    totalH: frameH + Math.max(postH, shadow),
  }
}

export const drawSign = (ctx, x, y, layout, theme, pal) => {
  const postX = Math.round(x + layout.frameW / 2) - 3
  const postY = y + layout.frameH - 2
  rect(ctx, postX, postY, 6, layout.postH + 2, 'ink-0', pal)
  rect(ctx, postX + 1, postY, 4, layout.postH, 'gold-2', pal)
  rect(ctx, postX + 1, postY, 1, layout.postH, 'gold-3', pal)
  paintFrame(ctx, x, y, layout.frameW, layout.frameH, theme, pal, { seed: 9 })
  drawRichLines(
    ctx,
    layout.measured,
    x + layout.inset,
    y + layout.inset,
    pal[theme.text] ?? '#000000',
    { align: 'center', width: layout.frameW - layout.inset * 2 },
  )
  return { w: layout.totalW, h: layout.totalH }
}

// -- Clock ---------------------------------------------------------------------

const drawClockIcon = (ctx, x, y, band, pal) => {
  const sunRows = ['..ooo..', '.oyyyo.', 'oyyyyyo', 'oyywwyo', 'oyyyyyo', '.oyyyo.', '..ooo..']
  if (band === 'night') {
    paintSprite(
      ctx,
      ['..ooo..', '.owwo..', 'owwoo..', 'owwo...', 'owwoo..', '.owwo..', '..ooo..'],
      { o: 'ink-0', w: 'blue-4' },
      pal,
      x,
      y,
    )
  } else {
    const [fillId, shineId] =
      band === 'evening'
        ? ['red-3', 'gold-4']
        : band === 'morning'
          ? ['gold-3', 'gold-5']
          : ['gold-4', 'gold-5']
    paintSprite(ctx, sunRows, { o: 'ink-0', y: fillId, w: shineId }, pal, x, y)
  }
}

export const clockLayout = (fonts, theme, band = 'day') => {
  const role = fonts.hud
  const text = CLOCK_TIMES[band] ?? CLOCK_TIMES.day
  const measured = measureRichLines(measureCtx(), role, [[text]])
  const iconW = 7
  const iconGap = 3
  const contentW = iconW + iconGap + measured.width
  const contentH = Math.max(7, measured.height)
  const inset = theme.borderWidth + theme.padding
  const frameW = Math.ceil(contentW) + inset * 2
  const frameH = contentH + inset * 2
  const shadow = theme.shadow
  return {
    band,
    text,
    role,
    measured,
    iconW,
    iconGap,
    contentW,
    contentH,
    inset,
    frameW,
    frameH,
    shadow,
    totalW: frameW + shadow,
    totalH: frameH + shadow,
  }
}

export const drawClock = (ctx, x, y, layout, theme, pal) => {
  paintFrame(ctx, x, y, layout.frameW, layout.frameH, theme, pal, { seed: 7 })
  const iconY = y + layout.inset + Math.round((layout.contentH - 7) / 2)
  drawClockIcon(ctx, x + layout.inset, iconY, layout.band, pal)
  drawRichLines(
    ctx,
    layout.measured,
    x + layout.inset + layout.iconW + layout.iconGap,
    y + layout.inset + Math.round((layout.contentH - layout.measured.height) / 2),
    pal[theme.text] ?? '#000000',
  )
  return { w: layout.totalW, h: layout.totalH }
}

// -- Emote bubbles -------------------------------------------------------------

export const EMOTE_SIZE = 12

export const drawEmote = (ctx, x, y, emote, theme, pal) => {
  const mask = frameMask(EMOTE_SIZE, EMOTE_SIZE, theme.corner, theme.cornerKind, null)
  const dist = distanceMap(mask)
  const info = paintFrame(ctx, x, y, EMOTE_SIZE, EMOTE_SIZE, theme, pal, {
    mask,
    dist,
    shadow: theme.shadow,
    seed: 11 + emote.id.length,
  })
  const legend = { ...emote.legend }
  if (legend.$) legend.$ = theme.accent
  paintSprite(ctx, emote.rows, legend, pal, x + 2, y + 2, (dx, dy) => {
    const mx = dx + 2
    const my = dy + 2
    return mx < EMOTE_SIZE && my < EMOTE_SIZE && dist[my * EMOTE_SIZE + mx] > info.borderWidth
  })
  return { w: EMOTE_SIZE + theme.shadow, h: EMOTE_SIZE + theme.shadow }
}

export const emoteStripLayout = (theme) => {
  const gap = 4
  const width = EMOTES.length * EMOTE_SIZE + (EMOTES.length - 1) * gap + theme.shadow
  return { gap, width, height: EMOTE_SIZE + theme.shadow }
}

export const drawEmoteStrip = (ctx, x, y, theme, pal) => {
  const { gap } = emoteStripLayout(theme)
  EMOTES.forEach((emote, index) => {
    drawEmote(ctx, x + index * (EMOTE_SIZE + gap), y, emote, theme, pal)
  })
  return emoteStripLayout(theme)
}

// -- Listening ring ------------------------------------------------------------

export const RING_CANVAS = { w: 56, h: 32 }

export const ringVoice = (t) => {
  const raw = 0.5 + 0.34 * Math.sin(t * 2.4) + 0.16 * Math.sin(t * 4.3 + 1.1)
  return Math.max(0.1, Math.min(1, raw))
}

const ellipseRing = (ctx, cx, cy, rx, ry, thickness, id, pal, alpha) => {
  if (rx <= 0 || ry <= 0) return
  const innerRx = Math.max(0.5, rx - thickness)
  const innerRy = Math.max(0.5, ry - thickness * (ry / rx))
  ctx.globalAlpha = alpha
  ctx.fillStyle = pal[id] ?? '#ff00ff'
  for (let dy = -Math.ceil(ry); dy <= Math.ceil(ry); dy++) {
    let start = null
    const span = Math.ceil(rx) + 1
    for (let dx = -span; dx <= span; dx++) {
      const outer = (dx * dx) / (rx * rx) + (dy * dy) / (ry * ry) <= 1
      const inner = (dx * dx) / (innerRx * innerRx) + (dy * dy) / (innerRy * innerRy) <= 1
      const ok = outer && !inner
      if (ok && start === null) start = dx
      if (!ok && start !== null) {
        ctx.fillRect(cx + start, cy + dy, dx - start, 1)
        start = null
      }
    }
  }
  ctx.globalAlpha = 1
}

export const drawListeningRing = (ctx, cx, cy, t, theme, pal, opts = {}) => {
  const voice = opts.voice ?? ringVoice(t)
  const base = opts.base ?? 8
  const grow = opts.grow ?? 8
  const ripple = (t * 0.9) % 1
  const rx = Math.round(base + grow * voice)
  const ry = Math.max(3, Math.round(rx * 0.46))
  const accent = theme.accent
  const dark = shiftId(accent, -2)
  const light = shiftId(accent, 2)
  const rippleR = Math.round(rx + 3 + ripple * 3)
  const rippleRy = Math.max(3, Math.round(rippleR * 0.46))
  ellipseRing(ctx, cx, cy, rippleR, rippleRy, 1.4, accent, pal, (1 - ripple) * 0.35)
  ellipseRing(ctx, cx, cy, rx + 1, ry + 1, 1.5, dark, pal, 0.55)
  ellipseRing(ctx, cx, cy, rx, ry, 1.8, accent, pal, 0.95)
  ellipseRing(ctx, cx, cy, Math.max(3, rx - 2), Math.max(2, ry - 1), 1, light, pal, 0.6)
}

// -- Bag -----------------------------------------------------------------------

export const BAG_ITEMS = [ITEM_LETTER, ITEM_KEY, ITEM_BREAD]

export const bagLayout = (theme) => {
  const icon = 12
  const gap = 2
  const contentW = BAG_ITEMS.length * icon + (BAG_ITEMS.length - 1) * gap
  const contentH = icon
  const inset = theme.borderWidth + theme.padding
  const frameW = contentW + inset * 2
  const frameH = contentH + inset * 2
  const shadow = theme.shadow
  return {
    icon,
    gap,
    contentW,
    contentH,
    inset,
    frameW,
    frameH,
    shadow,
    totalW: frameW + shadow,
    totalH: frameH + shadow,
  }
}

export const drawBag = (ctx, x, y, layout, theme, pal) => {
  const info = paintFrame(ctx, x, y, layout.frameW, layout.frameH, theme, pal, { seed: 17 })
  const clip = (localX, localY) => {
    const mx = localX
    const my = localY
    return (
      mx >= 0 &&
      my >= 0 &&
      mx < info.mask.w &&
      my < info.mask.h &&
      info.dist[my * info.mask.w + mx] > info.borderWidth
    )
  }
  BAG_ITEMS.forEach((item, index) => {
    const ix = layout.inset + index * (layout.icon + layout.gap)
    const iy = layout.inset
    paintSprite(ctx, item.rows, item.legend, pal, x + ix, y + iy, (dx, dy) =>
      clip(ix + dx, iy + dy),
    )
  })
  return { w: layout.totalW, h: layout.totalH }
}

// -- Buttons (shared by the menu panel and the phone screen) -------------------

const drawButton = (ctx, x, y, w, h, labelLayout, selected, theme, pal, seed) => {
  const lightFill = isLight(pal[theme.fill] ?? '#ffffff')
  const fillId = selected ? theme.accent : shiftId(theme.fill, lightFill ? -1 : 1)
  const textId = selected ? contrastId(pal, theme.accent) : theme.text
  paintFrame(ctx, x, y, w, h, theme, pal, {
    fill: fillId,
    shadow: 0,
    seed,
  })
  const inset = theme.borderWidth + theme.padding
  const innerH = h - inset * 2
  drawRichLines(
    ctx,
    labelLayout,
    x + inset,
    y + inset + Math.round((innerH - labelLayout.height) / 2),
    pal[textId] ?? '#000000',
    { align: 'center', width: w - inset * 2 },
  )
}

// -- Menu panel ----------------------------------------------------------------

export const menuLayout = (fonts, theme) => {
  const role = fonts.ui
  const mctx = measureCtx()
  const title = measureRichLines(mctx, role, [[MENU_TITLE]])
  const items = MENU_ITEMS.map((label) => ({
    label,
    measured: measureRichLines(mctx, role, [[label]]),
    selected: false,
  }))
  const inset = theme.borderWidth + theme.padding
  const panelExtra = 2
  const panelInset = inset + panelExtra
  const gap = 3
  const contentW = Math.max(
    86,
    Math.ceil(title.width),
    ...items.map((item) => Math.ceil(item.measured.width)),
  )
  const buttonH = Math.max(...items.map((item) => item.measured.height)) + inset * 2
  const dividerGap = 4
  const dividerH = 2
  const contentH =
    title.height +
    dividerGap +
    dividerH +
    dividerGap +
    items.length * buttonH +
    (items.length - 1) * gap
  const frameW = contentW + panelInset * 2
  const frameH = contentH + panelInset * 2
  const shadow = theme.shadow
  let cy = panelInset
  const dividerY = cy + title.height + dividerGap
  cy = dividerY + dividerH + dividerGap
  const buttons = items.map((item, index) => {
    const button = {
      x: panelInset,
      y: cy,
      w: contentW,
      h: buttonH,
      measured: item.measured,
      selected: index === MENU_SELECTED,
    }
    cy += buttonH + gap
    return button
  })
  return {
    role,
    title,
    inset,
    panelInset,
    contentW,
    contentH,
    frameW,
    frameH,
    dividerY,
    dividerW: 22,
    dividerH,
    buttons,
    shadow,
    totalW: frameW + shadow,
    totalH: frameH + shadow,
  }
}

export const drawMenu = (ctx, x, y, layout, theme, pal) => {
  paintFrame(ctx, x, y, layout.frameW, layout.frameH, theme, pal, { seed: 23 })
  const textColor = pal[theme.text] ?? '#000000'
  drawRichLines(ctx, layout.title, x + layout.panelInset, y + layout.panelInset, textColor, {
    align: 'center',
    width: layout.contentW,
  })
  const dividerX = x + layout.panelInset + Math.round((layout.contentW - layout.dividerW) / 2)
  rect(ctx, dividerX, y + layout.dividerY, layout.dividerW, layout.dividerH, theme.accent, pal)
  layout.buttons.forEach((button, index) => {
    drawButton(
      ctx,
      x + button.x,
      y + button.y,
      button.w,
      button.h,
      button.measured,
      button.selected,
      theme,
      pal,
      31 + index,
    )
  })
  return { w: layout.totalW, h: layout.totalH }
}

// -- Phone friend call screen --------------------------------------------------

const PHONE_ICON = [
  '.oooo.',
  'oAAAAo',
  'oASSAo',
  'oASSAo',
  'oASSAo',
  'oASSAo',
  'oAAAAo',
  'oAooAo',
  '.oooo.',
]

const drawPhoneBackdrop = (ctx, w, h, pal) => {
  rect(ctx, 0, 0, w, h, 'ink-0', pal)
  // A large faint pixel ring behind the card.
  const cx = Math.round(w / 2)
  const cy = Math.round(h / 2)
  for (const ring of [
    { r: 150, id: 'blue-1', alpha: 0.35 },
    { r: 128, id: 'teal-1', alpha: 0.35 },
  ]) {
    const { r, id, alpha } = ring
    ctx.globalAlpha = alpha
    ctx.fillStyle = pal[id] ?? '#000000'
    for (let y = -r; y <= r; y++) {
      const half = Math.floor(Math.sqrt(Math.max(0, r * r - y * y)))
      ctx.fillRect(cx - half, cy + y, 2, 1)
      ctx.fillRect(cx + half - 1, cy + y, 2, 1)
    }
    ctx.globalAlpha = 1
  }
  // Sparse pixel stars.
  for (let i = 0; i < 46; i++) {
    const sx = Math.floor(((i * 97 + 13) % 479) + 1)
    const sy = Math.floor(((i * 53 + 29) % 269) + 1)
    const id = i % 5 === 0 ? 'gold-4' : i % 3 === 0 ? 'ink-4' : 'blue-2'
    rect(ctx, sx, sy, i % 7 === 0 ? 2 : 1, 1, id, pal, 0.75)
  }
  // Top and bottom bands.
  rect(ctx, 0, 0, w, 3, 'blue-0', pal)
  rect(ctx, 0, h - 3, w, 3, 'blue-0', pal)
  rect(ctx, 0, 3, w, 1, 'teal-1', pal, 0.6)
  rect(ctx, 0, h - 4, w, 1, 'teal-1', pal, 0.6)
}

export const phoneLayout = (fonts, theme) => {
  const mctx = measureCtx()
  const nameRole = fonts.nameplate
  const statusRole = fonts.ui
  const timerRole = fonts.hud
  const name = measureRichLines(mctx, nameRole, [[PHONE_NAME]])
  const status = measureRichLines(mctx, statusRole, [[PHONE_STATUS]])
  const timer = measureRichLines(mctx, timerRole, [[PHONE_TIME]])
  const bubble = bubbleLayout(PHONE_LINES, fonts, theme, { tail: false, shadow: 0 })
  const inset = theme.borderWidth + theme.padding + 4
  const iconW = 6
  const iconGap = 5
  const headerH = Math.max(9, name.height, status.height, timer.height)
  const portraitW = 30 + (theme.borderWidth + 3) * 2
  const portraitH = 36 + (theme.borderWidth + 3) * 2
  const bodyGap = 8
  const contentW = Math.max(
    268,
    bubble.frameW + portraitW + bodyGap,
    iconW + iconGap + name.width + 24 + status.width + 8 + timer.width,
  )
  const bubbleW = contentW - portraitW - bodyGap
  const bubbleLayoutFixed = { ...bubble, frameW: Math.max(bubble.frameW, bubbleW) }
  const bodyH = Math.max(portraitH, bubbleLayoutFixed.frameH)
  const waveH = 16
  const gap = 6
  const buttonInset = theme.borderWidth + theme.padding
  const buttonMeasure = PHONE_BUTTONS.map((label) => measureRichLines(mctx, statusRole, [[label]]))
  const buttonH = Math.max(...buttonMeasure.map((item) => item.height)) + buttonInset * 2
  const buttonGap = 6
  const buttonW = Math.floor((contentW - buttonGap) / 2)
  const contentH = headerH + 8 + bodyH + gap + waveH + gap + buttonH
  const frameW = contentW + inset * 2
  const frameH = contentH + inset * 2
  const cardX = Math.round((480 - frameW) / 2)
  const cardY = Math.round((270 - frameH) / 2)
  const cLeft = cardX + inset
  let cy = cardY + inset
  const headerY = cy
  cy += headerH + 8
  const portrait = { x: cLeft, y: cy, w: portraitW, h: portraitH }
  const bubbleBox = {
    x: cLeft + portraitW + bodyGap,
    y: cy,
    layout: bubbleLayoutFixed,
  }
  cy += bodyH + gap
  const wave = {
    x: bubbleBox.x,
    y: cy,
    w: bubbleLayoutFixed.frameW,
    h: waveH,
    count: Math.max(6, Math.floor(bubbleLayoutFixed.frameW / 7)),
    barW: 2,
    gap: 3,
  }
  // Fit the bars inside the bubble width.
  wave.gap = Math.max(1, Math.floor((wave.w - wave.count * wave.barW) / (wave.count - 1)))
  cy += waveH + gap
  const buttons = PHONE_BUTTONS.map((label, index) => ({
    x: cLeft + index * (buttonW + buttonGap),
    y: cy,
    w: buttonW,
    h: buttonH,
    measured: buttonMeasure[index],
    selected: index === 0,
  }))
  return {
    fonts,
    theme,
    nameRole,
    statusRole,
    timerRole,
    name,
    status,
    timer,
    iconW,
    iconGap,
    header: { x: cLeft, y: headerY, w: contentW, h: headerH },
    contentW,
    contentH,
    inset,
    frameW,
    frameH,
    cardX,
    cardY,
    portrait,
    bubble: bubbleBox,
    wave,
    buttons,
    shadow: theme.shadow,
  }
}

export const drawPhoneStatic = (ctx, layout, theme, fonts, pal) => {
  drawPhoneBackdrop(ctx, 480, 270, pal)
  const { cardX, cardY, frameW, frameH } = layout
  paintFrame(ctx, cardX, cardY, frameW, frameH, theme, pal, { seed: 29 })
  const textColor = pal[theme.text] ?? '#000000'

  // Header: phone icon + name on the left, status and timer on the right.
  const hx = layout.header.x
  const hy = layout.header.y
  const iconY = hy + Math.round((layout.header.h - 9) / 2)
  paintSprite(
    ctx,
    PHONE_ICON,
    { o: 'ink-0', A: theme.accent, S: shiftId(theme.accent, 3) },
    pal,
    hx,
    iconY,
  )
  const nameX = hx + layout.iconW + layout.iconGap
  drawRichLines(
    ctx,
    layout.name,
    nameX,
    hy + Math.round((layout.header.h - layout.name.height) / 2),
    textColor,
  )
  const timerX = hx + layout.header.w - layout.timer.width
  drawRichLines(
    ctx,
    layout.timer,
    timerX,
    hy + Math.round((layout.header.h - layout.timer.height) / 2),
    textColor,
  )
  const statusX = timerX - 8 - layout.status.width
  drawRichLines(
    ctx,
    layout.status,
    statusX,
    hy + Math.round((layout.header.h - layout.status.height) / 2),
    pal[theme.accent] ?? '#000000',
  )

  // Portrait tile.
  const portrait = layout.portrait
  const lightFill = isLight(pal[theme.fill] ?? '#ffffff')
  paintFrame(ctx, portrait.x, portrait.y, portrait.w, portrait.h, theme, pal, {
    fill: shiftId(theme.fill, lightFill ? -1 : 1),
    shadow: 0,
    seed: 37,
  })
  const pad = theme.borderWidth + 3
  paintSprite(
    ctx,
    MIKI_PORTRAIT.rows,
    MIKI_PORTRAIT.legend,
    pal,
    portrait.x + pad,
    portrait.y + pad,
  )

  // Miki's line.
  const bubble = layout.bubble
  drawBubble(ctx, bubble.x, bubble.y, bubble.layout, theme, fonts, pal, {
    shadow: 0,
    tail: false,
    seed: 41,
  })

  // Buttons.
  layout.buttons.forEach((button, index) => {
    drawButton(
      ctx,
      button.x,
      button.y,
      button.w,
      button.h,
      button.measured,
      button.selected,
      theme,
      pal,
      53 + index,
    )
  })
  return { cardX, cardY, frameW, frameH }
}

export const drawPhoneBars = (ctx, layout, phase, theme, pal) => {
  const wave = layout.wave
  const accent = theme.accent
  const light = shiftId(accent, 2)
  const dark = shiftId(accent, -1)
  for (let i = 0; i < wave.count; i++) {
    const t = phase * 4.2 + i * 0.85
    const level = 0.5 + 0.32 * Math.sin(t) + 0.18 * Math.sin(t * 1.7 + 0.8)
    const h = Math.max(2, Math.round(2 + level * (wave.h - 2)))
    const x = wave.x + i * (wave.barW + wave.gap)
    const y = wave.y + wave.h - h
    rect(ctx, x, y, wave.barW, h, i % 3 === 0 ? light : accent, pal)
    rect(ctx, x, wave.y + wave.h - 1, wave.barW, 1, dark, pal, 0.8)
  }
}

// -- Sheet helpers -------------------------------------------------------------

export const drawBubbleSheet = (ctx, theme, fonts, pal) => {
  const npc = bubbleLayout(NPC_LINES, fonts, theme)
  drawBubble(ctx, 0, 0, npc, theme, fonts, pal, { seed: 3 })
  return { w: npc.totalW, h: npc.totalH }
}

export const drawBothBubblesSheet = (ctx, theme, fonts, pal) => {
  const npc = bubbleLayout(NPC_LINES, fonts, theme)
  const player = bubbleLayout(PLAYER_LINES, fonts, theme)
  const width = Math.max(npc.totalW, player.totalW)
  const gap = 6
  drawBubble(ctx, 0, 0, npc, theme, fonts, pal, { seed: 3 })
  drawBubble(
    ctx,
    width - player.frameW - player.shadow,
    npc.frameH + npc.tailH + gap,
    player,
    theme,
    fonts,
    pal,
    { seed: 4, variant: 'player' },
  )
  return {
    w: width,
    h: npc.frameH + npc.tailH + gap + player.frameH + player.tailH + player.shadow,
  }
}
