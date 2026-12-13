# Shadowslavedle — frontend

**A daily puzzle and lore database for the *Shadow Slave* web novel** — free, no account required, bilingual (English / Spanish), installable as a PWA.

[![Live site](https://img.shields.io/badge/live-shadowslavedle.com-38bdf8?style=flat-square)](https://shadowslavedle.com)
[![No framework](https://img.shields.io/badge/frontend-vanilla%20JS-f7df1e?style=flat-square)](#tech-stack)
[![PWA](https://img.shields.io/badge/PWA-service%20worker-5a0fc8?style=flat-square)](#pwa--offline)

![Shadowslavedle home](docs/screenshot-home.png)

> **This repository contains the frontend only.** The PHP/MySQL backend that powers the puzzles is not public — see [What's not here and why](#whats-not-here-and-why).

---

## What it is

Shadowslavedle is a fan-made web app built around a simple idea: give readers of *Shadow Slave* one small thing to do every day. Five puzzles take turns on the homepage, and everything resets at **00:00 UTC**. Progress and streaks live in the browser, so there is no signup, no password and no personal data stored.

| Game | What you do |
|---|---|
| **Classic** | Guess the character from their attributes, Wordle-style |
| **True Name** | Identify the bearer of a True Name with 7 attempts and progressive hints |
| **Bestiary** | Identify the Nightmare Creature from its description |
| **Shadow Grid** | Deduction grid puzzle with a generated solution |
| **Versus** | Vote in the daily 1v1 matchup; rankings persist across all visitors |

Alongside the games there is a **lore database** and a **bestiary** with search, so the site is both a toy and a reference.

## Features

**Frontend**
- Vanilla HTML/CSS/JS — no framework, no build step, no bundler, no dependencies
- Bilingual EN/ES with per-locale routes (`/` and `/es/`) and `hreflang` annotations
- Fully responsive, dark theme, CSS only
- Daily streak persisted in `localStorage`
- One JavaScript module per page (15 in total) plus shared ones for the footer, the streak and share cards
- Dynamically generated share cards and per-page Open Graph metadata

**PWA / offline**
- Web app manifest with maskable icons
- Service worker with **cache-first + stale-while-revalidate** for static assets
- **Network-only for the PHP backend** — game state is never served stale
- Versioned cache (`shadowslavedle-v23`) with automatic cleanup of old caches

**SEO & compliance**
- `sitemap.xml`, canonical URLs, JSON-LD structured data (`FAQPage`, `VideoGame`)
- **IndexNow** submission for Bing / Yandex (see `tools/`)
- Clean URLs without `.html` via `mod_rewrite`, with `301` redirects preserving old links
- Consent Mode v2 — consent denied by default, before any tag loads
- Privacy policy and terms in both languages

## Tech stack

| Layer | Technology |
|---|---|
| Frontend | HTML5, CSS3, vanilla JavaScript (ES6+) |
| Backend | PHP, PDO, MySQL — **not included in this repo** |
| Server | Apache + `mod_rewrite`, hosted on Plesk |
| Tooling | Node.js and PowerShell scripts for asset generation |

Nothing needs to be installed to read or modify the frontend.

## Project structure

```
.
├── index.html              # Home — game selector
├── classic.html            # Wordle-style character guesser
├── trueName.html           # Daily True Name puzzle
├── trueNames.html          # Archive / index of True Names
├── bestiary.html           # Creature database + search
├── ShadowGrid.html         # Deduction grid puzzle
├── versus.html             # Daily matchup voting
├── lore.html               # Lore database
├── faq.html, about.html    # Content pages
├── privacy.html, terms.html
├── es/                     # Spanish version (mirrors the root structure)
├── sw.js                   # Service worker
├── manifest.json           # PWA manifest
├── style.css, widgets.css
├── js/                     # One module per page + shared (streak, footer, share cards)
├── img/                    # Not included — see img/README.md
├── tools/                  # Maintenance scripts (OG images, roster build, IndexNow)
└── docs/                   # Screenshots for this README
```

## How the frontend talks to the backend

Every game page calls a JSON API (`api.php` in production) and renders the answer client-side. The endpoints the frontend consumes:

| Action | Purpose |
|---|---|
| `truename/init` | Today's True Name, attempts and hints |
| `guess` | Validate a True Name guess |
| `bestiary/init` | Today's creature |
| `grid/generate` | Generate a Shadow Grid solution |
| `grid/verify`, `grid/solve` | Check a grid submission |
| `versus/daily`, `versus/vote`, `versus/results`, `versus/ranking` | Daily matchup and persistent rankings |
| `search`, `random` | Lore and bestiary lookups |

The API is written in PHP over PDO, uses prepared statements throughout, and deduplicates votes by hashed voter token plus hashed IP.

## Running it locally

No dependencies and no build step — any static server works:

```bash
git clone https://github.com/Sheros04/shadowslavedle.git
cd shadowslavedle
python -m http.server 8000
```

Then open <http://localhost:8000>.

Two caveats:

- Clean URLs (`/lore` instead of `/lore.html`) depend on `mod_rewrite`, so they only work behind Apache. With a static server, use the `.html` paths directly.
- The game pages will show errors without the backend. The layout, the i18n, the service worker and the shared modules all work fine.

## What's not here and why

| Excluded | Reason |
|---|---|
| `api.php`, `db.php` | Server-side code with administrative endpoints. Not appropriate to publish. |
| `config.php` | Database credentials. |
| `img/` artwork | Third-party illustrations. I don't hold the rights to redistribute them. |
| `ads.txt` | Deployment-specific. |

Deliberately excluding the artwork is the point: this repo is meant to show the code, not to redistribute someone else's illustrations.

## What I'd do next

- Move the backend credentials to environment variables instead of a PHP config file
- Replace the hardcoded admin password with a proper hashed credential and a real session
- Add an automated test suite for the PHP endpoints
- Migrate game state from `localStorage` to server-side sessions so streaks survive a device change
- Introduce a small build step to fingerprint assets and drop the manual `?v=` bumps
- Add a CI workflow that lints the JavaScript on every push

## Disclaimer

Unofficial fan project. *Shadow Slave* is written by **Guiltythree**; all characters, names and artwork belong to their respective authors and artists. This site is not affiliated with or endorsed by the author or publisher. No third-party artwork is distributed in this repository.
