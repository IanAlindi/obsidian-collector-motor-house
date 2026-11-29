# OBSIDIAN — Collector Motor House

**Live:** https://obsidian-collector-motor-house.vercel.app

A website for a classic and collector car dealership, built around one idea: **the visitor holds the light.**

- **Opening** — plays by itself once per visit: an engraved monogram draws in, the name appears, then a circle of light opens onto the car, like the iris in an old picture house. Any tap, key or scroll opens it straight away.
- **Music** — an original piano nocturne with the warmth of an old shellac record, played as if on a gramophone. It fades in on the visitor's first tap or click, because browsers do not allow sound before that. The spinning record at top right turns it off or on, and the choice is remembered.
- **Hero** — the car sits in darkness; the cursor (or finger, or phone tilt on Android) is the studio lamp. Press to flood it with light.
- **Manifesto** — words light up as you read them; a line of light draws itself along a fender.
- **Collection** — a radio-style tuning dial: drag, swipe, flick or use the arrow keys. Every notch ticks, every lot clicks into a detent, the year rolls like an odometer and the photo changes with a passing sweep of light.
- **Dossier** — a full-screen file per vehicle that opens as a circle of light from where you clicked.
- **Index** — the whole collection as a catalogue list, with a floating preview.
- **Atelier · Ritual** — craft plates that catch the light as they pass; the four acts of ownership.
- **Private viewing** — a request form sealed by holding a wax seal.

The music (`assets/audio/nocturne.mp3`, 56 s, looped seamlessly) was composed for this site with ElevenLabs Music. The dial's clicks are synthesised live in the browser. Music pauses when the tab is hidden.

## Run it

It is a static site: plain HTML, CSS and JavaScript, with no build step.

```
python -m http.server 5173
```

Then open http://localhost:5173.

## Deployment
The site is hosted on Vercel (project `obsidian-collector-motor-house`) and connected to this GitHub repository: every push to `main` deploys to production automatically. `vercel.json` sets caching and security headers, and `.vercelignore` keeps this README and `DESIGN.md` off the public site.

**Link previews:** `assets/img/og.jpg` (1200 × 630) is the image shown when the link is shared on WhatsApp, iMessage, Facebook, LinkedIn, X or Slack. The Open Graph and Twitter tags in `index.html` point to it by its full address. If you move to your own domain, replace `https://obsidian-collector-motor-house.vercel.app` in those tags (and the canonical link) with the new address.
The opening plays once per browser session. Open a new tab or clear session storage to see it again.

## Replace before launch

| What | Where |
|---|---|
| **Inventory** (names, years, stories, specs) | `assets/js/data.js`. All 19 lots are **sample content** written to match the images. |
| Showroom address, phone, email, social link | `index.html`, footer (marked with `[brackets]`) |
| Dealership name (OBSIDIAN is a placeholder) | `index.html`: title, wordmarks, meta tags |
| Brand copy (hero, manifesto, ritual, atelier) | `index.html`. It is a starting draft in the house voice; check every claim against how you actually work. |
| Social preview address | Already set to the Vercel address. Update it if you move to your own domain (see Deployment). |

### Connecting the viewing form
The form currently confirms on screen and **sends nothing**. To receive requests, set an endpoint that accepts JSON:

```html
<form class="form" id="viewing-form" novalidate data-endpoint="https://your-endpoint.example/viewing" ...>
```

The site POSTs `{ name, contact, lot, date, note }` as JSON. Formspree, Basin, a serverless function or your CRM's webhook all work.

### Adding or changing a vehicle
1. Add two images: `assets/img/v/<id>-2000.webp` and `<id>-1000.webp` (16:9, black studio). Add a close-up as `<id>-detail-1600.webp` and `<id>-detail-900.webp`.
2. Add an entry to `assets/js/data.js` with the same `id`. The dial, index, dossier and form list update by themselves.

## Imagery
Every image was generated for this project with ElevenLabs (Seedream 5.5), then checked at full resolution for wrong details: wheel counts, symmetry, mechanical sense, stray lettering or badges, and paint matching between a car's exterior and its dossier close-up. Nine images were regenerated and three were hand-retouched. The cars are original and unbadged: no real logos, badges or number plates.

The images are illustrative. Before launch, replace them with photographs of the real cars, or tell buyers clearly that they are illustrations.

## Built with
- Bodoni Moda (display) and EB Garamond (text and engraved capitals), both from Google Fonts
- [Lenis](https://github.com/darkroomengineering/lenis) for smooth scrolling on desktop, loaded from a CDN. If it fails to load, the site falls back to native scrolling.
- Everything else is hand-written: `assets/css/style.css`, `assets/js/main.js`, `assets/js/sound.js`.

Accessibility: full keyboard support (hold Space/Enter on the wax seal, arrow keys on the dial, Esc closes dialogs), screen-reader labels, a skip link and visible focus. With `prefers-reduced-motion`, animation is removed and the hold controls respond to a single press.

Design tokens and rules: see `DESIGN.md`.

## Credits
Website designed by **Ian Fredrick Alindi**. The credit appears in the footer of every page.
