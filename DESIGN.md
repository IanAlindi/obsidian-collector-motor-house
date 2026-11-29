# OBSIDIAN — Design System

**Concept: The Vault of Light.** A private vault in total darkness. Nothing is shown to the visitor; the visitor *reveals* it. The visitor holds the light, turns the dial and starts the engine, so every interaction says the same thing: you are in control. Restraint is the luxury. One accent colour, one serif, no generic cards and no decoration that has no job.

Direction based on: Rolls-Royce Motor Cars (cinematic craft close-ups, whisper-thin type, near-invisible navigation) and Bugatti (pure black, centred wordmark, tiny mono labels), both checked live. OBSIDIAN keeps that restraint and adds what neither has: tactile, sound-led, hands-on control.

---

## Colour

Dark only, with no light mode: the darkness *is* the brand. Every role has one token.

| Token | Value | Role |
|---|---|---|
| `--void` | `#080605` | Page background: sepia-black, like the shadow of an old print. |
| `--vault` | `#100d0a` | Raised surfaces: overlays, menu, dossier. |
| `--slate` | `#1a1611` | Inputs, hover fills. |
| `--line` | `rgba(239,229,208,.13)` | Hairlines, ticks, dividers. |
| `--line-strong` | `rgba(239,229,208,.3)` | Focused hairlines, active ticks. |
| `--ivory` | `#efe5d0` | Primary text, aged paper (about 16:1 on void). |
| `--ivory-dim` | `#b3a78f` | Secondary text (about 8:1). |
| `--ivory-faint` | `#8a7e69` | Captions and meta, 12px and up (about 4.8:1). |
| `--brass` | `#c4a05a` | The single accent, antique gold: needle, fleurons, hallmarks, focus ring (about 8:1). |
| `--brass-glow` | `#e3c27f` | Gold at the peak of a light sweep or hover; drop capital; designer credit. |
| `--grade` | `sepia(.16) saturate(.86) contrast(1.04)` | A warm print grade applied to every photograph. |
| `--error` | `#d4694f` | Form errors only. |
| `--success` | `#9fb8a2` | Confirmation only. |

Rules: brass appears at most once or twice per screen. No gradients except light: radial falloff that imitates a lamp.

## Typography

- **Display — Bodoni Moda** (variable, optical size 6–96). Headlines, vehicle names and numerals. Weight 400–500; *italic* for the second beat of a line.
- **Text — EB Garamond** 400/500, roman and italic. Body copy, like a fine book or an auction catalogue.
- **Labels — EB Garamond** in engraved capitals (uppercase, tracking `.18–.2em`). Lot numbers ("Lot Nº 01"), eyebrows, spec labels, buttons.
- Roman numerals mark sections (I to V) and the copyright year (MMXXVI). The manifesto opens with a gold italic drop capital.

| Token | Size | Line | Use |
|---|---|---|---|
| `--t-hero` | `clamp(3.25rem, 10.5vw, 10.5rem)` | .88 | Hero headline |
| `--t-xl` | `clamp(2.6rem, 6.6vw, 6.25rem)` | .95 | Section titles |
| `--t-l` | `clamp(2rem, 4vw, 3.75rem)` | 1.02 | Vehicle names, manifesto |
| `--t-m` | `clamp(1.35rem, 2vw, 1.75rem)` | 1.25 | Sub-heads, act titles |
| `--t-body-l` | `1.125rem` | 1.6 | Lead paragraphs |
| `--t-body` | `1rem` | 1.65 | Body |
| `--t-label` | `.75rem` | 1.4 | Mono labels |
| `--t-micro` | `.6875rem` | 1.4 | Hallmarks, tick numerals |

Body measure 60–68ch.

## Spacing

8-point scale: `4 8 12 16 24 32 48 64 96 128 192`.
Gutter `--gutter: clamp(20px, 5vw, 80px)`. Section rhythm `--section: clamp(112px, 18vh, 208px)`. Content max 1440px.

## Shape & depth

- Radius: `0` for everything structural. `999px` only for circular controls (seal, knob, sound).
- No drop shadows. Depth comes from **light**: radial glows, masks and vignettes.
- Lines are 1px hairlines.

## Motion

- Ease: `--ease: cubic-bezier(.16,1,.3,1)` (expo-out, weighty and expensive). `--ease-io: cubic-bezier(.65,0,.35,1)`.
- Durations: `240ms` micro, `700ms` reveals, `1400ms` light sweeps.
- Signature moves: **light sweep** (masked reveal moving left→right like a passing lamp), **line rise** (text rises out of a mask), **odometer roll** (digits roll into place), **detent** (snap with overshoot).
- `prefers-reduced-motion`: all of these become instant fades; the opening is skipped and the seal responds to a single press.

## Music, sound & touch

- **Music**: an original 56 s piano nocturne (ElevenLabs Music) with the warmth of an old shellac record, looped sample-accurately. It plays through a gentle old-record tone filter with a whisper of surface crackle and fades in over 4 s. Browsers forbid sound before the visitor's first tap, click or key, so it starts on that first touch. The spinning gramophone record at top right turns it on or off (remembered), and the music pauses when the tab is hidden.
- **Clicks**, synthesised in Web Audio: `tick` (watch crown) and `detent` (dial notch), `sweep` (a light passing), and `thunk` (the wax seal pressing).
- **Haptics**: `navigator.vibrate` on Android only, and only after a real touch.

## Components

- **Opening**: an engraved double ring draws itself around an italic monogram, the name letterspaces into place, a fleuron appears, then an iris opens onto the hero (once per session; any input skips it).
- **Gramophone record**: the music control, a small shellac disc with a gold label that turns at 33⅓ rpm while music plays and pulses gently until the first touch.
- **Wax seal** (form submit): a circle with a 60-tick ring. Hold 1.15s to seal; releasing early unwinds it. Works with the keyboard (hold Space/Enter).
- **Fleuron**: rule, lozenge, rule in antique gold, opening each major section.
- **Text link / quiet button**: mono label plus a 1px underline that draws on hover. Focus shows a 1px brass outline offset by 4px.
- **Icon button**: 44px circle, hairline border, used for close, prev/next and sound.
- **Field**: underline only, label above in mono, brass caret, error text in `--error`.
- **Tuning dial**: a horizontal ruler of fine ticks under a fixed brass needle. Drag, flick, scroll or use the arrow keys; it snaps to each vehicle with a detent.
- **Dossier**: full-screen overlay revealed with a circular light expanding from the click point.
- **Navigation**: wordmark on the left; links plus the sound toggle on the right; on mobile a full-screen menu with display-size links.
- **Footer**: a giant wordmark that catches a light sweep on hover.

## Imagery

All images were made for OBSIDIAN: original, unbadged classic cars and motorcycles photographed in a pitch-black studio with the light sources out of frame. Edges fall to pure black, so images dissolve into `--void` (with a CSS radial mask as a safety net).
- Vehicles: 16:9, three-quarter front. Cockpits and details: 16:9. Craft and ritual plates: 3:4.
- Never show logos, badges or number plates.
- Icons: a tiny inline SVG set (arrow, close, plus, sound) drawn with 1px strokes. No emoji, no icon fonts.
