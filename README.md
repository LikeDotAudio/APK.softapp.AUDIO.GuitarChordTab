# AUDIO.GuitarChordTab — Guitar Chord Tab Maker

A chord on a standard-tuned guitar neck (**E A D G B E**, low to high) and one of its **inversions
right beside it**, each drawn as a chord box: × and ○ above the nut, dots on the frets (the lowest
note in gold), the fret number when the shape sits up the neck, and the note each string sounds
underneath.

- **Pick** a root and chord (23 qualities: triads, sus, power, 6ths, 7ths, add9, 9ths, 6/9, 11), or
  **type** one — `Am7`, `D/F#`, `Bb6/9`, `G°7`. A slash bass picks the inversion.
- **Inversion** buttons choose which chord tone the right-hand neck puts lowest: 1st (the 3rd),
  2nd (the 5th), 3rd (the 7th)…
- **◀ ▶** step through every playable shape, easiest first: fretted notes within four frets, at most
  four fingers (a barre counts as one), every chord tone present (a perfect 5th may be dropped).
- **Tap the neck** to put a finger down (tap again to lift it), tap above the nut to mute or open a
  string, **▲ ▼** to slide the five frets shown. *What it could be* lists every reading of the notes
  under your fingers — root position, inversion or slash chord — and a click makes it the chord.
- **♪ Strum** plays the shape (Web Audio, no samples). **+ Tab** / **+ Both** add shapes to the
  **tab sheet**, kept in this browser; **Copy** and **Download .txt** take it away.
- **Follow Tune of Day**: each chord Tune of Day plays becomes the chord here, live.

**Documents**: [Manual](Documentation/%F0%9F%A7%A9Manual%20and%20Artifacts/MANUAL.md) · [Contracts](Documentation/%F0%9F%A4%9DStandards%20and%20Protocols/CONTRACTS.md) · [Character](Documentation/%F0%9F%8F%9BPhilosophy/CHARACTER.md) · [Ideas](Documentation/%F0%9F%92%A1Notes%20and%20Ideas/DEVELOPMENT-IDEAS.md)

## SDK and the bus

Loads the full softapp SDK: `vendor/apk-contracts` (topics, tokens, report contract),
`/FrontEnd/shared/apk-bus.js` (the bench bus) and `vendor/apk-softapp` (`describe()` — the ? / F1
panel —, problem cards, the log, theme inherit). Topics are built with
`APKContracts.Topics.gui.topic`, never written by hand:

| Topic | Way | Payload |
|---|---|---|
| `APK.audio/Gui/Chords/TuneOfDay/Now` | in (live) | `{ name, notes, step, steps, key, bpm }` — published by TIME.TuneOfDayMidi on every chord |
| `APK.audio/Gui/Chords/GuitarChordTab/Now` | out (live) | `{ chord, tuning, shape, shown, inversion: { name, label, shape } }` |

Off the bench (no `APKBus`, no broker) it is the same page with no bus, and says so top right.

## Files

- `chords.js` — the theory, pure functions: parse, voicings, inversions, identify, tab text.
- `app.js` — the page: draws the necks, takes taps, strums, keeps the sheet, talks to the bus.
- `index.html`, `style.css` — the page and its look (house palette; the neck is chalkboard green).
- `test/chords.test.js` — `npm test` (Node 18+, no dependencies).

The launcher files it from `display.json` as Utilities → Instruments → *Guitar Chord Tab Maker*.

Remote: https://github.com/LikeDotAudio/APK.softapp.AUDIO.GuitarChordTab

- [Principles](Documentation/🏛Philosophy/PRINCIPLES.md) — what it keeps.
- [Architecture](Documentation/🧩Manual and Artifacts/ARCHITECTURE.md) — how it is used, its parts, its data flow.
- [Delivery](Documentation/🌍Publishing/DELIVERY.md) — which image carries it and where it lands.

<!-- wiki:smoke -->
**Smoke test** — ✅ PASS 2/2 since 2026-11-12 00:39 EST — [results](Documentation/%F0%9F%A7%A9Manual%20and%20Artifacts/SMOKE.md)
<!-- /wiki:smoke -->
