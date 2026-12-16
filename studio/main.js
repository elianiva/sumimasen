// The studio shell: tabs, the time band switch, and direction import and export. Each tab is a
// section module under ./sections/<id>/index.js that exports `title` and `mount(root)`.

import { store } from './core/store.js'
import { BANDS } from './core/palette.js'
import { h } from './core/pixel.js'
import { SECTIONS, loadSection } from './core/sections.js'

const tabs = document.querySelector('#tabs')
const bands = document.querySelector('#bands')
const main = document.querySelector('#section')
let cleanup = null

const current = () => {
  const id = location.hash.slice(1)
  return SECTIONS.includes(id) ? id : 'board'
}

const show = async () => {
  const id = current()
  const mod = await loadSection(id)
  if (id !== current()) return
  cleanup?.()
  cleanup = null
  main.replaceChildren()
  for (const a of tabs.children) {
    if (a.dataset.id === id) a.setAttribute('aria-current', 'page')
    else a.removeAttribute('aria-current')
  }
  if (!mod) {
    main.append(h('p', { class: 'empty' }, `The ${id} section is not built yet.`))
    return
  }
  cleanup = mod.mount(main) ?? null
}

const renderTabs = async () => {
  const loaded = await Promise.all(SECTIONS.map(loadSection))
  tabs.replaceChildren(
    ...SECTIONS.map((id, i) => h('a', { href: `#${id}`, 'data-id': id }, loaded[i]?.title ?? id)),
  )
}

const renderBands = () => {
  const band = store.get('palette.band', 'day')
  bands.replaceChildren(
    ...Object.keys(BANDS).map((name) =>
      h(
        'button',
        {
          class: 'chip',
          'aria-pressed': String(name === band),
          onclick: () => store.set('palette.band', name),
        },
        name[0].toUpperCase() + name.slice(1),
      ),
    ),
  )
}

store.subscribe((key) => {
  if (key === 'palette.band' || key === '*') renderBands()
  if (key === '*') show()
})

document.querySelector('#export').addEventListener('click', () => {
  const blob = new Blob([JSON.stringify(store.snapshot(), null, 2)], { type: 'application/json' })
  const a = h('a', { href: URL.createObjectURL(blob), download: 'sumimasen-direction.json' })
  a.click()
  URL.revokeObjectURL(a.href)
})

document.querySelector('#import').addEventListener('change', async (event) => {
  const [file] = event.target.files
  if (!file) return
  store.replace(JSON.parse(await file.text()))
  event.target.value = ''
})

document.querySelector('#reset').addEventListener('click', () => {
  if (confirm('Forget every choice in this browser?')) store.replace({})
})

window.addEventListener('hashchange', show)
await renderTabs()
renderBands()
show()
