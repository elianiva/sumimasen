// The Board: pinned variations, free direction notes, and the direction brief assembled from every
// section's summary(). The brief is the hand-off from the studio to the design document.

import { store } from '../../core/store.js'
import { h } from '../../core/pixel.js'
import { loadSections } from '../../core/sections.js'

export const title = 'Board'

const brief = async () => {
  const lines = ['# Sumimasen art direction', '']
  for (const [id, mod] of await loadSections()) {
    if (id === 'board' || !mod.summary) continue
    lines.push(`## ${mod.title ?? id}`, '', ...[mod.summary()].flat(), '')
  }
  const notes = store.get('board.notes', '').trim()
  if (notes) lines.push('## Notes', '', notes, '')
  const pins = store.get('board.pins', [])
  if (pins.length)
    lines.push(
      '## Pinned',
      '',
      ...pins.map((p) => `- ${p.section}: ${p.title}${p.note ? ` (${p.note})` : ''}`),
      '',
    )
  return lines.join('\n')
}

export const mount = (root) => {
  const render = async () => {
    const pins = store.get('board.pins', [])
    const text = await brief()

    const pinCards = pins.length
      ? h(
          'div',
          { class: 'grid', style: 'grid-template-columns:repeat(auto-fill,minmax(200px,1fr))' },
          pins.map((p, i) =>
            h(
              'div',
              { class: 'card', style: 'cursor:default' },
              p.thumb
                ? h(
                    'div',
                    { class: 'stage' },
                    h('img', {
                      src: p.thumb,
                      class: 'pixel',
                      style: 'max-width:100%;image-rendering:pixelated',
                    }),
                  )
                : null,
              h('span', { class: 'label' }, p.section),
              h('strong', {}, p.title),
              h('input', {
                type: 'text',
                value: p.note ?? '',
                placeholder: 'Note',
                onchange: (e) => {
                  const next = store
                    .get('board.pins', [])
                    .map((q, j) => (j === i ? { ...q, note: e.target.value } : q))
                  store.set('board.pins', next)
                },
              }),
              h(
                'button',
                {
                  onclick: () =>
                    store.set(
                      'board.pins',
                      store.get('board.pins', []).filter((_, j) => j !== i),
                    ),
                },
                'Unpin',
              ),
            ),
          ),
        )
      : h('p', { class: 'empty' }, 'No pins yet.')

    const briefBox = h('textarea', {
      readonly: true,
      style: 'min-height:420px;font-family:ui-monospace,monospace;font-size:12px',
    })
    briefBox.value = text

    root.replaceChildren(
      h('div', { class: 'section-head' }, h('h1', {}, 'Board')),
      h(
        'div',
        { class: 'split', style: 'grid-template-columns:1fr 420px' },
        h('div', { class: 'stack' }, h('div', { class: 'panel' }, h('h2', {}, 'Pinned'), pinCards)),
        h(
          'div',
          { class: 'stack' },
          h(
            'div',
            { class: 'panel stack' },
            h('h2', {}, 'Notes'),
            h(
              'textarea',
              { onchange: (e) => store.set('board.notes', e.target.value) },
              store.get('board.notes', ''),
            ),
          ),
          h(
            'div',
            { class: 'panel stack' },
            h(
              'div',
              { class: 'row', style: 'justify-content:space-between' },
              h('h2', { style: 'margin:0' }, 'Brief'),
              h(
                'div',
                { class: 'row' },
                h(
                  'button',
                  { onclick: () => navigator.clipboard.writeText(briefBox.value) },
                  'Copy',
                ),
                h(
                  'button',
                  {
                    onclick: () => {
                      const a = h('a', {
                        href: URL.createObjectURL(
                          new Blob([briefBox.value], { type: 'text/markdown' }),
                        ),
                        download: 'sumimasen-art-direction.md',
                      })
                      a.click()
                      URL.revokeObjectURL(a.href)
                    },
                  },
                  'Download',
                ),
              ),
            ),
            briefBox,
          ),
        ),
      ),
    )
  }

  render()
  return store.subscribe((key) => {
    if (key !== 'board.notes') render()
  })
}
