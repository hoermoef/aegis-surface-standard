# Aegis Surface Standard — OpenUI/UX Spec v1

![GitHub license](https://img.shields.io/badge/license-MIT-blue.svg) 

<img src="https://raw.githubusercontent.com/hoermoef/aegis-surface-standard/main/assets/grok-icon.jpg" width="64" alt="Grok">
  
[![Built with Grok](https://img.shields.io/badge/Built%20with-Grok-black?logo=data:image/svg+xml;base64,...)](https://github.com/hoermoef/aegis-surface-standard)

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
