// The studio's sections, in tab order. Each is ./sections/<id>/index.js and exports:
//   title: string                     the tab label
//   mount(root: HTMLElement)          renders into root; may return a cleanup function
//   summary?(): string                Markdown lines for the direction brief on the Board

export const SECTIONS = ['board', 'palette', 'type', 'ui', 'characters']

const modules = {}

export const loadSection = (id) => {
  modules[id] ??= import(`../sections/${id}/index.js`).catch((error) => {
    console.error(`Section ${id} failed to load`, error)
    return null
  })
  return modules[id]
}

export const loadSections = async () =>
  (await Promise.all(SECTIONS.map(async (id) => [id, await loadSection(id)]))).filter(([, m]) => m)
