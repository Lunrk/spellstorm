# Spell Storm

Spell Storm is a browser game controlled with hand gestures and voice commands.
Cast seven spells, survive twenty increasingly difficult waves, and defeat a
boss every five waves.

This repository is a TypeScript cleanup of the original prototype. The game
rules, balancing, visuals, sounds, bilingual interface, gesture recognition,
and voice commands are preserved.

## Features

- Real-time hand tracking powered by MediaPipe Hands
- English and French voice commands through the Web Speech API
- Seven spells: shield, fire, lightning, poison, heal, freeze, and black hole
- Twenty waves, four bosses, special enemies, drops, levels, and high scores
- Virtual and camera backgrounds
- Procedurally generated sound effects and music using the Web Audio API
- Responsive canvas rendering with no image or audio assets
- Responsive, keyboard-friendly interface with reduced-motion support

## Requirements

- Node.js 20 or newer
- pnpm 11
- Chrome or Edge for voice recognition
- A camera and microphone

The game must run from `localhost` or HTTPS because browsers restrict access to
the camera and microphone on insecure origins.

## Getting started

```bash
pnpm install
pnpm dev
```

Open the local URL printed by Vite, allow camera and microphone access, then
select a language and background before starting.

## Commands

```bash
pnpm dev        # start the development server
pnpm typecheck  # validate the TypeScript source
pnpm build      # type-check and create the production bundle
pnpm preview    # preview the production bundle locally
```

## Controls

| Spell | Gesture | English command | French command |
| --- | --- | --- | --- |
| Shield | Open hand | `shield` | `bouclier` |
| Fire | Point at a target | `fire` | `feu` |
| Lightning | Point | `lightning` | `éclair` |
| Poison | Move your hand | `poison` | `poison` |
| Heal | None | `heal` | `soin` |
| Freeze | Open hand | `freeze` | `gel` |
| Black hole | Point | `black hole` | `trou noir` |

Press `Escape` or say `pause` to pause the game.

## Project structure

```text
.
├── index.html                 # game screens and HUD
├── main.ts                    # game state, gameplay, rendering, and lifecycle
├── src/audio.ts               # procedural sound effects and music
├── src/browser-globals.d.ts   # browser and MediaPipe API declarations
├── src/config.ts              # balancing and immutable game configuration
├── src/gesture.ts             # gesture recognition and smoothing
├── src/i18n.ts                # English and French commands and labels
├── src/speech.ts              # microphone and speech-recognition controller
├── style.css                  # complete visual design
├── tsconfig.json              # TypeScript configuration
└── vite.config.ts             # local and production bundling
```

## Accessibility

- All menu actions and selectors are available from the keyboard.
- Focus states are visible and modal screens receive focus when opened.
- Status messages use live regions for assistive technologies.
- Text and controls use high-contrast colors and responsive sizing.
- Animations are reduced when `prefers-reduced-motion` is enabled.

## Browser support

Hand tracking works in modern browsers with camera access. Voice recognition is
implemented with the Web Speech API and is currently best supported in Chrome
and Edge. The game displays a clear status when the microphone is unavailable
or permission is denied.

## Privacy

Camera frames are processed by MediaPipe in the browser. Spell Storm does not
include analytics, a backend, or an account system. The selected language,
background mode, and best score are stored locally in the browser.
