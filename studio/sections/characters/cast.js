// The Chapter 1 cast and the option lists the editor exposes. Every colour is a palette id
// ('ramp-step') so palette edits and the time band switch repaint every sprite.

export const BODY_SHAPES = [
  { id: 'slim', label: 'Slim' },
  { id: 'standard', label: 'Standard' },
  { id: 'broad', label: 'Broad' },
]

export const HAIR_STYLES = [
  { id: 'short', label: 'Short' },
  { id: 'messy', label: 'Messy' },
  { id: 'bob', label: 'Bob' },
  { id: 'bun', label: 'Bun' },
  { id: 'ponytail', label: 'Ponytail' },
  { id: 'bandana', label: 'Bandana' },
  { id: 'crop', label: 'Crop' },
]

export const EYE_STYLES = [
  { id: 'bright', label: 'Bright' },
  { id: 'dot', label: 'Dot' },
  { id: 'happy', label: 'Happy' },
  { id: 'sleepy', label: 'Sleepy' },
  { id: 'glasses', label: 'Glasses' },
]

export const OUTFIT_STYLES = [
  { id: 'tee', label: 'Tee' },
  { id: 'hoodie', label: 'Hoodie' },
  { id: 'shirt', label: 'Shirt' },
  { id: 'vest', label: 'Vest' },
  { id: 'uniform', label: 'Uniform' },
  { id: 'cardigan', label: 'Cardigan' },
  { id: 'dress', label: 'Dress' },
]

export const PROPS = [
  { id: 'none', label: 'None' },
  { id: 'suitcase', label: 'Suitcase' },
  { id: 'cap', label: 'Uniform cap' },
  { id: 'schoolbag', label: 'School bag' },
  { id: 'apron', label: 'Apron' },
  { id: 'cane', label: 'Cane' },
  { id: 'phone', label: 'Phone' },
  { id: 'wateringcan', label: 'Watering can' },
  { id: 'ball', label: 'Ball' },
]

// Outfit silhouette: hem width and leg covering.
export const OUTFIT_LEGS = {
  tee: 'shorts',
  hoodie: 'pants',
  shirt: 'pants',
  vest: 'pants',
  uniform: 'pants',
  cardigan: 'skirt',
  dress: 'skirt',
}

export const PROPORTIONS = [
  { id: 'chibi', label: 'Chibi' },
  { id: 'tall', label: 'Tall' },
]

export const OUTLINES = [
  { id: 'full', label: 'Full' },
  { id: 'selective', label: 'Selective' },
  { id: 'none', label: 'None' },
]

export const SHADING = [
  { id: 'shaded', label: 'Warm shadow' },
  { id: 'flat', label: 'Flat' },
]

export const PORTRAITS = [
  { id: 'off', label: 'Off' },
  { id: 'bust', label: '32×32 bust' },
  { id: 'closeup', label: '48×48 close-up' },
]

export const defaultDirection = () => ({
  proportion: 'chibi',
  outline: 'full',
  shading: 'shaded',
})

export const CAST = [
  {
    id: 'player',
    name: 'Player',
    role: 'Newcomer with a suitcase',
    body: 'standard',
    skin: 'skin-4',
    hairStyle: 'short',
    hair: 'ink-1',
    eyes: 'bright',
    outfit: { style: 'hoodie', top: 'teal-4', accent: 'gold-4', bottom: 'blue-1', shoes: 'ink-1' },
    prop: 'suitcase',
    propColor: 'gold-2',
    propAccent: 'gold-4',
  },
  {
    id: 'tanaka',
    name: '田中さん',
    role: 'Neighbour, 72, tomatoes and モモ',
    body: 'slim',
    skin: 'skin-4',
    hairStyle: 'bun',
    hair: 'ink-3',
    eyes: 'happy',
    outfit: {
      style: 'cardigan',
      top: 'red-4',
      accent: 'ink-5',
      bottom: 'violet-2',
      shoes: 'ink-1',
    },
    prop: 'cane',
    propColor: 'gold-1',
    propAccent: 'gold-3',
  },
  {
    id: 'yamamoto',
    name: '山本さん',
    role: 'Landlord, 50s, gardener',
    body: 'broad',
    skin: 'skin-2',
    hairStyle: 'crop',
    hair: 'ink-2',
    eyes: 'dot',
    outfit: { style: 'shirt', top: 'green-3', accent: 'gold-4', bottom: 'gold-1', shoes: 'gold-0' },
    prop: 'wateringcan',
    propColor: 'blue-3',
    propAccent: 'teal-4',
  },
  {
    id: 'kenta',
    name: 'けんた',
    role: '9, shortcut kid',
    body: 'slim',
    skin: 'skin-4',
    hairStyle: 'messy',
    hair: 'gold-1',
    eyes: 'bright',
    outfit: { style: 'tee', top: 'gold-4', accent: 'red-3', bottom: 'blue-2', shoes: 'red-3' },
    prop: 'ball',
    propColor: 'red-3',
    propAccent: 'ink-5',
  },
  {
    id: 'sato',
    name: '佐藤さん',
    role: 'Night konbini clerk, student',
    body: 'standard',
    skin: 'skin-3',
    hairStyle: 'bob',
    hair: 'violet-1',
    eyes: 'sleepy',
    outfit: { style: 'vest', top: 'blue-2', accent: 'ink-5', bottom: 'ink-1', shoes: 'ink-1' },
    prop: 'schoolbag',
    propColor: 'gold-1',
    propAccent: 'gold-3',
  },
  {
    id: 'miki',
    name: 'みき',
    role: 'Phone friend',
    body: 'standard',
    skin: 'skin-4',
    hairStyle: 'ponytail',
    hair: 'red-1',
    eyes: 'bright',
    outfit: { style: 'dress', top: 'red-4', accent: 'gold-4', bottom: 'red-3', shoes: 'gold-1' },
    prop: 'phone',
    propColor: 'ink-1',
    propAccent: 'teal-4',
  },
  {
    id: 'attendant',
    name: 'Station attendant',
    role: 'Sakashita station',
    body: 'standard',
    skin: 'skin-4',
    hairStyle: 'short',
    hair: 'ink-1',
    eyes: 'dot',
    outfit: { style: 'uniform', top: 'blue-2', accent: 'gold-4', bottom: 'blue-1', shoes: 'ink-1' },
    prop: 'cap',
    propColor: 'blue-2',
    propAccent: 'gold-4',
  },
  {
    id: 'baker',
    name: 'Bakery owner',
    role: 'Shopping street bakery',
    body: 'broad',
    skin: 'skin-3',
    hairStyle: 'bandana',
    hair: 'ink-2',
    eyes: 'happy',
    outfit: { style: 'shirt', top: 'ink-5', accent: 'red-3', bottom: 'gold-1', shoes: 'gold-0' },
    prop: 'apron',
    propColor: 'gold-3',
    propAccent: 'red-3',
  },
]

export const castById = (id) => CAST.find((c) => c.id === id) ?? CAST[0]
