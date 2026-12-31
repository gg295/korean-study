# 한국어 Study

A Duolingo-style Korean study app for personal use, following Seoul National University Korean 1A (review of units 1–4, then units 5–8).

- Vocabulary, grammar and conversation lessons with matching, listening, sentence building and typing exercises
- XP, daily goal, streak and spaced-repetition practice
- Progress and mascot photos stay on the device (localStorage)
- Installable PWA that works offline

Open the GitHub Pages link in Chrome on Android, then ⋮ › Add to Home screen.

## Version 3

This is the `v3` branch, served from https://gg295.github.io/korean-study/v3/. Version 1 lives on `main` at https://gg295.github.io/korean-study/ and version 2 on the `v2` branch at https://gg295.github.io/korean-study/v2/.

A repository has one Pages site, published from `main`, so every push to this branch copies the app into the `v3/` folder on `main` (see `.github/workflows/publish-v3.yml`). Edit the app here, not in that folder. Bump the cache number in `sw.js` when files are added or removed.

Progress and mascots are copied from version 2 (or version 1) the first time version 3 opens, then kept separately.

### Design

The Seoul subway at night: each unit is a line on the metro map, lessons are its stations, and a train draws the line as you scroll. Neobrutalist outlines and hard shadows on a dark ground, 3D push buttons for answers and main actions.

- `data.js`, `numbers.js`: course content, unchanged from version 1
- `app.js`: lessons, rewards and screens
- `stickers.js`: the drawings, shown here as neon signs
- `sound.js`: sound effects, synthesised in the browser
- `fx.js`: sparks and train doors
- `fonts/`: Black Han Sans, Galmuri 11 and a renamed Pretendard (SIL Open Font License, see `fonts/LICENSE.txt`), cut down to the characters the app uses. New Korean text outside that set falls back to the device's font.

### Default mascots

There is no default file on this branch. Put a file named `fictional-mascots.json` next to `index.html` and the app uses it as its default mascots. It is the same format as Settings › Import mascot pack:

```json
{ "type": "kstudy-mascot-set", "mascots": [
  { "type": "kstudy-mascot", "name": "Name", "happy": [], "neutral": [], "upset": [], "body": [] }
] }
```

Each list holds images as `data:image/...;base64,...` strings; a single `kstudy-mascot` object also works. Mascots imported or edited in Settings take priority on that device. Without the file, the app uses the mascots saved on the device, or the drawn one. This repository and site are public, so anything in the file is too.
