// Hand-authored pixel parts. Every row is a 16-column string (except torso and leg slices, which
// say their x offset), painted with semantic tokens:
//   s/S skin + shade, h/H/I hair + shade + highlight, t/T top + shade, u/U accent + shade,
//   b/B bottom + shade, f/F shoe + shade, p/P/q/Q prop base/accent + shade, e eye, w eye white,
//   m mouth, o line.

export const LAYOUT = {
  chibi: {
    head: { skinY: 4, eyeY: 6, mouthY: 9, hairY: 1 },
    torso: { y: 12, rows: 5, x: 4, w: 8, sideX: 5, sideW: 6 },
    armsY: 13,
    armRows: 4,
    legs: { y: 17, rows: 6, x: 2 },
    skirt: { y: 17, rows: 3, x: 2 },
    handY: 16,
    headTop: 1,
  },
  tall: {
    head: { skinY: 3, eyeY: 5, mouthY: 8, hairY: 1 },
    torso: { y: 10, rows: 6, x: 4, w: 8, sideX: 5, sideW: 6 },
    armsY: 11,
    armRows: 5,
    legs: { y: 16, rows: 7, x: 2 },
    skirt: { y: 16, rows: 3, x: 2 },
    handY: 15,
    headTop: 1,
  },
}

export const BUILD = {
  slim: { torsoX: 5, torsoW: 6, sideX: 6, sideW: 4, armLeft: 3, armRight: 11 },
  standard: { torsoX: 4, torsoW: 8, sideX: 5, sideW: 6, armLeft: 2, armRight: 12 },
  broad: { torsoX: 3, torsoW: 10, sideX: 4, sideW: 8, armLeft: 1, armRight: 13 },
}

// ---------- Head skin ----------

export const HEADS = {
  chibi: {
    down: [
      '.....ssssss.....',
      '....sssssssS....',
      '...sssssssssS...',
      '...sssssssssS...',
      '...sssssssssS...',
      '...sssssssssS...',
      '....sssssssS....',
      '.....sssssS.....',
    ],
    up: [
      '.....ssssss.....',
      '....sssssssS....',
      '...sssssssssS...',
      '...sssssssssS...',
      '...sssssssssS...',
      '...sssssssssS...',
      '....sssssssS....',
      '.....sssssS.....',
    ],
    side: [
      '.....ssssss.....',
      '....sssssssS....',
      '...sssssssssS...',
      '..ssssssssssS...',
      '..ssssssssssS...',
      '...sssssssssS...',
      '...sssssssssS...',
      '....sssssssS....',
    ],
  },
  tall: {
    down: [
      '......ssss......',
      '.....sssssS.....',
      '....sssssssS....',
      '....sssssssS....',
      '....sssssssS....',
      '....sssssssS....',
      '.....sssssS.....',
    ],
    up: [
      '......ssss......',
      '.....sssssS.....',
      '....sssssssS....',
      '....sssssssS....',
      '....sssssssS....',
      '....sssssssS....',
      '.....sssssS.....',
    ],
    side: [
      '......ssss......',
      '.....sssssS.....',
      '....sssssssS....',
      '...ssssssssS....',
      '...ssssssssS....',
      '...ssssssssS....',
      '....sssssssS....',
    ],
  },
}

// ---------- Eyes & mouths ----------

export const EYES = {
  down: {
    bright: { dy: 0, rows: ['.....we..we.....', '.....ee..ee.....'] },
    dot: { dy: 0, rows: ['.....e....e.....', '.....e....e.....'] },
    happy: { dy: 0, rows: ['.....e....e.....', '....e.e..e.e....'] },
    sleepy: { dy: 0, rows: ['....eee..eee....', '.....e....e.....'] },
    glasses: {
      dy: -1,
      rows: ['...oooo..oooo...', '...oweo..oweo...', '...oeeo..oeeo...', '...oooo..oooo...'],
    },
  },
  side: {
    bright: { dy: 0, rows: ['....we..........', '....ee..........'] },
    dot: { dy: 0, rows: ['....e...........', '....e...........'] },
    happy: { dy: 0, rows: ['.....e..........', '....e.e.........'] },
    sleepy: { dy: 0, rows: ['....ee..........', '....e...........'] },
    glasses: {
      dy: -1,
      rows: ['...oooo.........', '...oweooooo.....', '...oeeo.........', '...oooo.........'],
    },
  },
}

export const MOUTHS = {
  down: {
    closed: ['.......mm.......'],
    open: ['.......mm.......', '.......mm.......'],
  },
  side: {
    closed: ['...mm...........'],
    open: ['...mm...........', '...m............'],
  },
}

// ---------- Torsos (base slice without x offset; width depends on view and build) ----------

export const TORSOS = {
  chibi: {
    down: ['tttttttT', 'tttttttT', 'tttttttT', 'tttttttT', 'tttttTTT'],
    up: ['tttttttT', 'tttttttT', 'tttttttT', 'tttttttT', 'tttttTTT'],
    side: ['tttttT', 'tttttT', 'tttttT', 'tttttT', 'ttttTT'],
  },
  tall: {
    down: ['tttttttT', 'tttttttT', 'tttttttT', 'tttttttT', 'ttttttTT', 'tttttTTT'],
    up: ['tttttttT', 'tttttttT', 'tttttttT', 'tttttttT', 'ttttttTT', 'tttttTTT'],
    side: ['tttttT', 'tttttT', 'tttttT', 'tttttT', 'tttttT', 'ttttTT'],
  },
}

// ---------- Legs (12-column slices at x = 2: offsets 0..11 map to columns 2..13) ----------

const leg = (rows) => rows

export const LEGS = {
  chibi: {
    down: [
      leg([
        '..bbbbbbbb..',
        '..bbb..bbB..',
        '..bbB..bbB..',
        '.ffff..bbB..',
        '.fFff..fff..',
        '.......ffff.',
      ]),
      leg([
        '..bbbbbbbb..',
        '..bbb..bbB..',
        '..bbB..bbB..',
        '..bbB..bbB..',
        '..fff..fff..',
        '.ffff..ffff.',
      ]),
      leg([
        '..bbbbbbbb..',
        '..bbb..bbB..',
        '..bbB..bbB..',
        '..bbB..ffff.',
        '..fff..ffFf.',
        '.ffff.......',
      ]),
      leg([
        '..bbbbbbbb..',
        '..bbb..bbB..',
        '..bbB..bbB..',
        '..bbB..bbB..',
        '..fff..fff..',
        '.ffff..ffff.',
      ]),
    ],
    up: [
      leg([
        '..bbbbbbbb..',
        '..bbb..bbB..',
        '..bbB..bbB..',
        '..ffF..bbB..',
        '..fFf..fff..',
        '.......fFf..',
      ]),
      leg([
        '..bbbbbbbb..',
        '..bbb..bbB..',
        '..bbB..bbB..',
        '..bbB..bbB..',
        '..fff..fff..',
        '..fFf..fFf..',
      ]),
      leg([
        '..bbbbbbbb..',
        '..bbb..bbB..',
        '..bbB..bbB..',
        '..bbB..ffF..',
        '..fff..fFf..',
        '..fFf.......',
      ]),
      leg([
        '..bbbbbbbb..',
        '..bbb..bbB..',
        '..bbB..bbB..',
        '..bbB..bbB..',
        '..fff..fff..',
        '..fFf..fFf..',
      ]),
    ],
    side: [
      leg([
        '...bbbbbb...',
        '.bbB..bbB...',
        '.bbB..bbB...',
        '.bbB..fff...',
        'ffff..fFf...',
        'fFff........',
      ]),
      leg([
        '...bbbbbb...',
        '...bbbbbB...',
        '...bbbbbB...',
        '...bbbbBB...',
        '..ffff......',
        '..fFff......',
      ]),
      leg([
        '...bbbbbb...',
        '.bbB..bbB...',
        '.bbB..bbB...',
        '.fff..bbB...',
        'fFf...fff...',
        '.....fFff...',
      ]),
      leg([
        '...bbbbbb...',
        '...bbbbbB...',
        '...bbbbbB...',
        '...bbbbBB...',
        '..ffff......',
        '..fFff......',
      ]),
    ],
  },
  tall: {
    down: [
      leg([
        '..bbbbbbbb..',
        '..bbb..bbB..',
        '..bbB..bbB..',
        '..bbB..bbB..',
        '.ffff..bbB..',
        '.fFff..fff..',
        '.......ffff.',
      ]),
      leg([
        '..bbbbbbbb..',
        '..bbb..bbB..',
        '..bbB..bbB..',
        '..bbB..bbB..',
        '..bbB..bbB..',
        '..fff..fff..',
        '.ffff..ffff.',
      ]),
      leg([
        '..bbbbbbbb..',
        '..bbb..bbB..',
        '..bbB..bbB..',
        '..bbB..bbB..',
        '..bbB..ffff.',
        '..fff..ffFf.',
        '.ffff.......',
      ]),
      leg([
        '..bbbbbbbb..',
        '..bbb..bbB..',
        '..bbB..bbB..',
        '..bbB..bbB..',
        '..bbB..bbB..',
        '..fff..fff..',
        '.ffff..ffff.',
      ]),
    ],
    up: [
      leg([
        '..bbbbbbbb..',
        '..bbb..bbB..',
        '..bbB..bbB..',
        '..bbB..bbB..',
        '..ffF..bbB..',
        '..fFf..fff..',
        '.......fFf..',
      ]),
      leg([
        '..bbbbbbbb..',
        '..bbb..bbB..',
        '..bbB..bbB..',
        '..bbB..bbB..',
        '..bbB..bbB..',
        '..fff..fff..',
        '..fFf..fFf..',
      ]),
      leg([
        '..bbbbbbbb..',
        '..bbb..bbB..',
        '..bbB..bbB..',
        '..bbB..bbB..',
        '..bbB..ffF..',
        '..fff..fFf..',
        '..fFf.......',
      ]),
      leg([
        '..bbbbbbbb..',
        '..bbb..bbB..',
        '..bbB..bbB..',
        '..bbB..bbB..',
        '..bbB..bbB..',
        '..fff..fff..',
        '..fFf..fFf..',
      ]),
    ],
    side: [
      leg([
        '...bbbbbb...',
        '.bbB..bbB...',
        '.bbB..bbB...',
        '.bbB..bbB...',
        '.bbB..fff...',
        'ffff..fFf...',
        'fFff........',
      ]),
      leg([
        '...bbbbbb...',
        '...bbbbbB...',
        '...bbbbbB...',
        '...bbbbbB...',
        '...bbbbBB...',
        '..ffff......',
        '..fFff......',
      ]),
      leg([
        '...bbbbbb...',
        '.bbB..bbB...',
        '.bbB..bbB...',
        '.bbB..bbB...',
        '.fff..bbB...',
        'fFf...fff...',
        '.....fFff...',
      ]),
      leg([
        '...bbbbbb...',
        '...bbbbbB...',
        '...bbbbbB...',
        '...bbbbbB...',
        '...bbbbBB...',
        '..ffff......',
        '..fFff......',
      ]),
    ],
  },
}

// ---------- Skirts (12-column slices at x = 2) ----------

export const SKIRTS = {
  chibi: {
    down: ['..bbbbbbBB..', '.bbbbbbbBBB.', '.bbbbbbBBBB.'],
    up: ['..bbbbbbBB..', '.bbbbbbBBBB.', '.bbbbbbBBBB.'],
    side: ['...bbbbbb...', '..bbbbbbbb..', '..bbbbBBBB..'],
  },
  tall: {
    down: ['..bbbbbbBB..', '.bbbbbbbBBB.', '.bbbbbbBBBB.'],
    up: ['..bbbbbbBB..', '.bbbbbbBBBB.', '.bbbbbbBBBB.'],
    side: ['...bbbbbb...', '..bbbbbbbb..', '..bbbbBBBB..'],
  },
}

// ---------- Arms (2 wide, rows depend on proportion) ----------

export const ARMS = {
  chibi: {
    long: ['tt', 'tt', 'tT', 'sS'],
    short: ['tt', 'sS', 'sS', 'sS'],
  },
  tall: {
    long: ['tt', 'tt', 'tt', 'tT', 'sS'],
    short: ['tt', 'tt', 'sS', 'sS', 'sS'],
  },
}

// ---------- Outfit overlays (relative to torso top; standard widths 8 down/up, 6 side) ----------

export const OUTFITS = {
  tee: {
    down: { top: ['..uuuu..', '...uu...'] },
    up: { top: ['..uuuu..'] },
    side: { top: ['uu....', '.u....'] },
  },
  hoodie: {
    down: { top: ['.TTTTTT.', '..u..u..'], bottom: ['.TTTTTT.'] },
    up: {
      top: ['.TTTTTT.', '.TttttT.', '.TttttT.', '.TTTTTT.'],
    },
    side: { top: ['....TT', '...uT.'], bottom: ['..TTT.'] },
  },
  shirt: {
    down: { top: ['..uuuu..', '...uu...', '....u...', '....u...'] },
    up: { top: ['..uuuu..', '.TTTTTT.'] },
    side: { top: ['uu....', '.u....', '.u....', '.u....'] },
  },
  vest: {
    down: { top: ['..uuuu..', '...uu...', '....u...', '....T...', '....T...'] },
    up: { top: ['..uuuu..', '.TTTTTT.'] },
    side: { top: ['uu....', '.uu...', '..u...', '..T...', '..T...'] },
  },
  uniform: {
    down: { top: ['.uT..Tu.', '.T....T.', '...uu...', '...uu...'], bottom: ['.TTTTTT.'] },
    up: { top: ['.uT..Tu.', '.T....T.'], bottom: ['.TTTTTT.'] },
    side: { top: ['uT....', 'T.....', '..uu..', '..uu..'], bottom: ['.TTTT.'] },
  },
  cardigan: {
    down: { top: ['...uu...', '..TuuT..', '..TuuT..', '..TuuT..'] },
    up: { top: ['.TTTTTT.'] },
    side: { top: ['uu....', 'uT....', 'uT....', 'uT....', 'uT....'] },
  },
  dress: {
    down: { top: ['..uuuu..', '...uu...'], bottom: ['.uuuuuu.'] },
    up: { top: ['..uuuu..'], bottom: ['.uuuuuu.'] },
    side: { top: ['uu....', '.u....'], bottom: ['.uuuu.'] },
  },
}
