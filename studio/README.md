# Art Studio

A local studio for steering the look of 住みません: the palette, type, UI elements, and characters.
It is plain HTML and ES modules with no build step. Choices save in the browser and export as one
JSON file, the direction.

Run it with `amp orb services ensure` (service `studio`) or any static server:

```sh
python3 -m http.server 4310 --directory studio
```

## Layout

| Path                     | Owns                                                                                                                   |
| ------------------------ | ---------------------------------------------------------------------------------------------------------------------- |
| `index.html`, `main.js`  | The shell: tabs, the time band switch, import, export, reset.                                                          |
| `styles.css`             | Studio chrome and shared classes: `panel`, `grid`, `split`, `row`, `stack`, `label`, `chip`, `stage`, `card`, `empty`. |
| `core/store.js`          | The direction store and `pin()` for the Board.                                                                         |
| `core/palette.js`        | The 48-colour palette by id (`green-3`) and the time band swap.                                                        |
| `core/pixel.js`          | Pixel canvases, `paintGrid`, `paintRect`, and the `h()` element helper.                                                |
| `sections/<id>/index.js` | One tab. Exports `title`, `mount(root)`, and optionally `summary()`.                                                   |

## Store keys

Each section writes only keys under its own prefix and may read any key. Re-render when a key you
read changes: `store.subscribe((key) => …)`, and return the unsubscribe from `mount` as cleanup.

| Key             | Writer     | Value                                                                                                                                                |
| --------------- | ---------- | ---------------------------------------------------------------------------------------------------------------------------------------------------- |
| `palette.ramps` | Palette    | `{ ink: [6 hex], skin, red, gold, green, teal, blue, violet }`                                                                                       |
| `palette.band`  | Shell      | `'morning' \| 'day' \| 'evening' \| 'night'`                                                                                                         |
| `type.roles`    | Type       | `{ ui, dialogue, sign, nameplate, hud }`, each `{ family, size, weight }`. `family` is a CSS font-family list; `size` is in art pixels at 480 × 270. |
| `type.*`        | Type       | Anything else the Type section needs.                                                                                                                |
| `ui.*`          | UI         | Anything the UI section needs.                                                                                                                       |
| `characters.*`  | Characters | Anything the Characters section needs.                                                                                                               |
| `board.pins`    | `pin()`    | Pinned variations shown on the Board.                                                                                                                |
| `board.notes`   | Board      | Free direction notes.                                                                                                                                |

Paint with palette ids, never raw hex, so a palette edit or a time band repaints everything:
`bandColors()` returns `{ id: hex }` for the current band. `ink-0` is the outline colour.
