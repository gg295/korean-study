# 한국어 Study

A Duolingo-style Korean study app for personal use, following Seoul National University Korean 1A (review of units 1–4, then units 5–8).

- Vocabulary, grammar and conversation lessons with matching, listening, sentence building and typing exercises
- XP, daily goal, streak and spaced-repetition practice
- Progress and mascot photos stay on the device (localStorage)
- Installable PWA that works offline

Open the GitHub Pages link in Chrome on Android, then ⋮ › Add to Home screen.

## Version 2

This is the `v2` branch. Version 1 lives on `main` at https://gg295.github.io/korean-study/ and this version is served from https://gg295.github.io/korean-study/v2/.

A repository has one Pages site, published from `main`, so every push to this branch copies the app into the `v2/` folder on `main` (see `.github/workflows/publish-v2.yml`). Edit the app here, not in that folder. Bump the cache number in `sw.js` when files are added or removed.

Progress, mascots and background are copied from version 1 the first time version 2 opens, then kept separately.

### Default mascots

Put a file named `fictional-mascots.json` next to `index.html` and the app uses it as its default mascots. It is the same format as Settings › Import mascot pack:

```json
{ "type": "kstudy-mascot-set", "mascots": [
  { "type": "kstudy-mascot", "name": "Name", "happy": [], "neutral": [], "upset": [], "body": [] }
] }
```

Each list holds images as `data:image/...;base64,...` strings; a single `kstudy-mascot` object also works. Mascots imported or edited in Settings take priority on that device. Without the file, the app uses the mascots saved on the device, or the drawn one. This repository and site are public, so anything in the file is too.
