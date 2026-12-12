# Aegis Surface Standard — OpenUI/UX Spec v1

![GitHub license](https://img.shields.io/badge/license-MIT-blue.svg) 

A proposed open standard for one **default-deny consent interface** that works on a game HUD, a car windscreen / helmet visor, a desktop app and a Linux console, and can be skinned and extended (skins, widgets, plugins) without ever bypassing the owner's consent.

This repo is a standalone, zero-dependency static export of the interactive spec page, including the working multi-surface sandbox.

## Folder structure

```
aegis-surface-standard-repo/
├── index.html            # Full spec page (8 sections) + sandbox markup
├── styles.css            # Midnight-glass / cyan-hairline theme
├── app.js                # Sandbox logic (vanilla JS, no build step)
├── assets/
│   ├── game.jpg          # Game HUD concept
│   ├── windscreen.jpg    # Windscreen / helmet HUD concept
│   ├── pc.jpg            # PC screen menu concept
│   └── linux.jpg         # Linux tiling visualisation concept
├── canvas-source/
│   └── aegis-canvas.tsx  # Original Cursor Canvas source (reference only; does not run on GitHub Pages)
├── .gitignore
└── README.md
```

## Preview locally

```bash
cd aegis-surface-standard-repo
python3 -m http.server 8000
# open http://localhost:8000
```

(Opening `index.html` directly via `file://` also works.)

## Sandbox behaviour

- Switch between **Windscreen AR**, **Game HUD**, **PC menu** and **Linux tiling**; the same request data renders on each.
- Per-item **Allow / Deny** for Northstar Logistics and Meridian Bank. Unanswered items read "Denied until you answer".
- **Windscreen AR:** consent controls stay locked until "Vehicle parked" is on.
- **Game HUD:** "Open queue overlay" pauses the game and shows the queue.
- **Go public / unfiltered:** shows a single warning with confirm / cancel; once confirmed all items become Unfiltered and controls are disabled. **Reset demo** restores defaults.

## Push to GitHub and enable Pages

1. Create an empty repository on GitHub (e.g. `aegis-surface-standard`), with no README or licence.
2. In this folder:

```bash
git init -b main
git add .
git commit -m "Aegis Surface Standard v1: spec page and sandbox"
git remote add origin https://github.com/hoermoef/aegis-surface-standard.git
git push -u origin main
```

   Or with the GitHub CLI: `gh repo create aegis-surface-standard --public --source=. --remote=origin --push`

3. On GitHub: **Settings → Pages → Build and deployment → Source: Deploy from a branch**, branch `main`, folder `/ (root)`, then Save.
4. After a minute the site is live at `https://<your-user>.github.io/aegis-surface-standard/`.

## Licence

No licence has been chosen yet. Add a `LICENSE` file (e.g. MIT for code, CC BY 4.0 for the spec text) before publishing publicly.
