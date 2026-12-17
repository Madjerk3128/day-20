# Day 20 — The Mirror of You

A mobile-first 3D surprise for Netraa. Static site: HTML + CSS + vanilla JS, Three.js and GSAP from CDN. No build, no backend.

## Folder structure
```
day20/
├── index.html
├── style.css
├── script.js
└── README.md
```

## Upload from a phone (GitHub in Chrome)
1. Open github.com in Chrome, log in, tap ⋮ → **Desktop site**.
2. **New repository** → name it e.g. `day20` → Public → **Create**.
3. Tap **uploading an existing file**, choose all 4 files, then **Commit changes**.

## Enable GitHub Pages
1. Repo → **Settings** → **Pages**.
2. Source: **Deploy from a branch** → Branch: `main` / `(root)` → **Save**.
3. Wait ~1 minute. Link: `https://YOUR-USERNAME.github.io/day20/`

## Final checklist
- [ ] All 4 files are in the repo root (index.html at top level).
- [ ] Page loads over HTTPS with internet on (CDN scripts and Google Fonts).
- [ ] Tap ENTER MY WORLD, then the mirror. All 5 chapters advance with their buttons.
- [ ] Envelope opens, letter scrolls and reads clearly, CLOSE THE LETTER works.
- [ ] Final mirror, heart, "Day 20 completed", STAY A LITTLE LONGER all work.
- [ ] Music toggle (top right) turns sound on and off. Sound never starts by itself.
- [ ] No sideways scroll at 360, 375, 390, 412 px widths.
- [ ] Reload restarts the experience from the beginning.

## Notes
- Without WebGL, a gradient fallback with the same story and letter is shown.
- Reduced-motion settings slow the particles and camera sway.
- Change the letter text in `LETTER` and chapter text in `CHAP` at the bottom of `script.js`.
