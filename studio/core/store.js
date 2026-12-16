// The direction store: every choice made in the studio, as flat dotted keys such as
// 'palette.colors' or 'type.dialogue'. It lives in localStorage so a reload keeps the direction.
// Each section writes only keys under its own prefix and may read any key.

const KEY = 'sumimasen-studio/v1'
const listeners = new Set()

const load = () => {
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? '{}')
  } catch {
    return {}
  }
}

let state = load()

const save = () => localStorage.setItem(KEY, JSON.stringify(state))

const notify = (key) => {
  for (const fn of listeners) fn(key, state[key])
}

export const store = {
  /** Read a key, or `fallback` when the studio has no choice for it yet. */
  get(key, fallback) {
    return key in state ? state[key] : fallback
  },
  /** Write a key. Pass `undefined` to forget a choice. */
  set(key, value) {
    if (value === undefined) {
      const { [key]: _removed, ...rest } = state
      state = rest
    } else {
      state = { ...state, [key]: value }
    }
    save()
    notify(key)
  },
  /** Call `fn(key, value)` after every write. Returns an unsubscribe function. */
  subscribe(fn) {
    listeners.add(fn)
    return () => listeners.delete(fn)
  },
  snapshot() {
    return structuredClone(state)
  },
  /** Replace the whole direction, as when importing a file. */
  replace(next) {
    state = structuredClone(next)
    save()
    notify('*')
  },
}

/**
 * Pin a variation to the Board, so it joins the direction brief.
 * `thumb` is an optional image data URL, such as `canvas.toDataURL()`.
 */
export const pin = ({ section, title, note = '', thumb = '' }) => {
  const pins = store.get('board.pins', [])
  const id = `${section}-${pins.length}-${title}`.replaceAll(/\s+/g, '-')
  store.set('board.pins', [...pins, { id, section, title, note, thumb }])
}
