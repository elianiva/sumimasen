// Role props, authored as small grids over the 16×24 frame. Side view faces left and is mirrored
// for right. Each prop returns layers drawn either behind the arms (body), on the head, or on the
// ground, so held props sit in the hand and caps sit over hair.

import { LAYOUT, BUILD } from './parts.js'

const mirror = (rows) => rows.map((r) => [...r].reverse().join(''))

const fitPropOverlay = (rows, build) => {
  if (build === 'standard') return rows
  if (build === 'slim') return rows.map((r) => [...r].slice(1, -1).join(''))
  return rows.map((r) => '.' + r + '.')
}

const apronDown = ['p......p', '.pppppp.', '.pppppP.', '.qqqqqq.', 'pppppppp', 'pPppppPp']
const apronDownSlim = apronDown.map((r) => [...r].filter((_, i) => i !== 3 && i !== 4).join(''))
const apronUp = ['........', '........', '...qq...', '..qQQq..', '..q..q..', '........']
const apronSide = ['pp....', 'ppp...', 'ppP...', 'qqq...', 'ppp...', 'ppp...']

const CAP = {
  down: ['...pppppp...', '..pppppppp..', '.pppppppppP.', '.qqqqqqqqqq.'],
  up: ['...pppppp...', '..pppppppp..', '.pppppppppP.', '.qqqqqqqqqq.'],
  side: ['....pppppp..', '..ppppppppp.', '.pppppppppP.', 'qqqqqqqqq...'],
}

const SUITCASE = ['.ppp.', '.p.p.', 'ppppP', 'ppppP', 'qqqqQ', 'ppqPP', 'ppqPP', 'PPPPP']

const CANE = ['ppp.', 'p.p.', '..p.', '..p.', '..p.', '..p.', '..P.', '..P.']

const PHONE = ['ppp', 'pqp', 'pqp', 'pPp']

const WATERING_CAN = ['.ppp...', 'p...p..', 'pppppq.', 'pPpppqq', '.PPP...']

const BALL = ['.pp.', 'pqPP', 'pqPP', '.PP.']

const BAG_UP = ['.pppppp.', 'ppppppPp', 'pppqqPpp', 'pppqqPpp', 'ppppppPp', '.pPPPPp.']

const BAG_SIDE = ['.ppp.', 'ppqPP', 'ppqPP', 'pppPP', '.PPP.']

const STRAPS_DOWN = ['.pp..pp.', '.pP..pP.', '.pp..pp.', '.pP..pP.']

const STRAP_SIDE = ['...p.', '..pp.', '..p..']

export const propLayers = (prop, view, proportion, build) => {
  const L = LAYOUT[proportion]
  const torsoY = L.torso.y
  const torsoX = view === 'side' ? BUILD[build].sideX : BUILD[build].torsoX
  const layers = []

  if (prop === 'cap') {
    layers.push({ x: 2, y: L.headTop, rows: CAP[view], attach: 'head', front: true })
  }

  if (prop === 'apron') {
    if (view === 'side') {
      const rows =
        build === 'standard'
          ? apronSide
          : build === 'slim'
            ? apronSide.map((r) => r.slice(0, 4))
            : apronSide.map((r) => r + '..')
      layers.push({ x: torsoX, y: torsoY, rows, attach: 'body' })
    } else if (view === 'up') {
      layers.push({ x: torsoX, y: torsoY, rows: fitPropOverlay(apronUp, build), attach: 'body' })
    } else {
      layers.push({
        x: torsoX,
        y: torsoY,
        rows: build === 'slim' ? apronDownSlim : fitPropOverlay(apronDown, build),
        attach: 'body',
      })
    }
  }

  if (prop === 'suitcase') {
    const x = view === 'side' ? 4 : 1
    layers.push({ x, y: 15, rows: SUITCASE, attach: 'ground' })
  }

  if (prop === 'cane') {
    const x = view === 'side' ? 5 : 11
    layers.push({ x, y: 15, rows: CANE, attach: 'ground' })
  }

  if (prop === 'phone') {
    const x = view === 'side' ? 5 : 11
    layers.push({ x, y: 12, rows: PHONE, attach: 'body', front: true })
  }

  if (prop === 'wateringcan') {
    if (view === 'side') {
      layers.push({ x: 1, y: 18, rows: mirror(WATERING_CAN), attach: 'ground' })
    } else {
      layers.push({ x: 8, y: 18, rows: WATERING_CAN, attach: 'ground' })
    }
  }

  if (prop === 'ball') {
    layers.push({ x: 11, y: 19, rows: BALL, attach: 'ground' })
  }

  if (prop === 'schoolbag') {
    if (view === 'up') {
      layers.push({ x: torsoX, y: torsoY, rows: fitPropOverlay(BAG_UP, build), attach: 'body' })
    } else if (view === 'down') {
      layers.push({
        x: torsoX,
        y: torsoY,
        rows: fitPropOverlay(STRAPS_DOWN, build),
        attach: 'body',
      })
    } else {
      layers.push({ x: 10, y: torsoY, rows: BAG_SIDE, attach: 'body' })
      layers.push({ x: torsoX + 1, y: torsoY, rows: STRAP_SIDE, attach: 'body' })
    }
  }

  return layers
}
