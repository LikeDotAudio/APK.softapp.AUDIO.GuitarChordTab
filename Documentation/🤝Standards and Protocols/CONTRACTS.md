# Contracts — AUDIO.GuitarChordTab

## Bus topics
Topics are built with `APKContracts.Topics.gui.topic`. Both are live messages.

| Topic | Way | Payload | Kept at |
|---|---|---|---|
| `APK.audio/Gui/Chords/TuneOfDay/Now` | subscribe | `name`, `notes` (MIDI), `step`, `steps`, `key`, `bpm` | `app.js:21`, `app.js:351` |
| `APK.audio/Gui/Chords/GuitarChordTab/Now` | publish | `chord`, `tuning` (`EADGBE`), `shape`, `shown`, `inversion` with `name`, `label`, `shape` | `app.js:22`, `app.js:367` |

The client id is `guitar-chord-tab-` and a random suffix (`app.js:385`). The page sends a message only when the body changes.

## Storage and files
| Item | Form | Kept at |
|---|---|---|
| Tab sheet | `localStorage['apk.guitar-chord-tab.sheet']`: a JSON array of `name` and `frets` | `app.js:18` |
| Download | `guitar-tab-<date-time>.txt`, plain text, eight chords to a line | `app.js:313` |

## Shape format
A shape is six values from low E to high e. A value is a fret number, `0` for open, or `null` for muted (`chords.js:14`).

## Exported functions (`chords.js`)
| Export | Kept at |
|---|---|
| `TUNING` = 40 45 50 55 59 64 | `chords.js:18` |
| `QUALITIES` (23 chord types: `suffix`, `name`, `iv`, `deg`, `opt`) | `chords.js:33` |
| `parseChord(text)` | `chords.js:95` |
| `voicings(chord, bassPc, {maxFret, span, limit})` | `chords.js:190` |
| `fingering(frets)` | `chords.js:161` |
| `inversionBasses(chord)` | `chords.js:141` |
| `identify`, `identifyNotes` | `chords.js:259` |
| `tabSheet(columns)` | `chords.js:316` |

## App description and problems
`APKSoftapp.describe` is at `app.js:25`. Its problem codes are `bus_missing`, `broker_unreachable`, `bad_input` and `unsupported_browser`.

## `display.json`
`id` `AUDIO-GuitarChordTab`, `entry` `index.html`, `tech` `web`, `group` `Utilities`, `subGroup` `Instruments` (`display.json:7`).

## Tests
Run `npm test`. There are 9 tests (2026-12-24). Node 18 or later is necessary.
