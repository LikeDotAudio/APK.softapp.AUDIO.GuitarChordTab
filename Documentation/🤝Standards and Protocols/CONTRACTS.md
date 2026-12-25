# Contracts — AUDIO.GuitarChordTab

## Bus topics
Topics are built with `APKContracts.Topics.gui.topic`. Both are live messages.

| Topic | Way | Payload | Kept at |
|---|---|---|---|
| `APK.audio/Gui/Chords/TuneOfDay/Now` | subscribe | JSON. The page reads `name`, `notes` (MIDI), `step`, `steps`, `key` | `app.js:21`, `app.js:351` |
| `APK.audio/Gui/Chords/GuitarChordTab/Now` | publish | `chord`, `tuning` (`EADGBE`), `shape`, `shown`, `inversion` with `name`, `label`, `shape` | `app.js:22`, `app.js:367` |

The client id is `guitar-chord-tab-` and a random suffix (`app.js:385`). The page sends a message only when the body changes.

## Storage and files
| Item | Form | Kept at |
|---|---|---|
| Tab sheet | `localStorage['apk.guitar-chord-tab.sheet']`: a JSON array of `name` and `frets` | `app.js:18` |
| Download | `guitar-tab-<date-time>.txt`, plain text, eight chords to a line | `app.js:313` |

## Shape format
In code and in storage a shape is six values from low E to high e: a fret number, `0` for open, or `null` for muted (`chords.js:18`). On the bus `shape` is a string from `shapeCode()`: `x` for muted, joined without a separator, or with `-` when a fret is 10 or more (`chords.js:302`).

## Exported functions (`chords.js`)
| Export | Kept at |
|---|---|
| `TUNING` = 40 45 50 55 59 64 | `chords.js:18` |
| `QUALITIES` (23 chord types: `suffix`, `name`, `iv`, `deg`, `opt`) | `chords.js:33` |
| `parseChord(text)` | `chords.js:95` |
| `voicings(chord, bassPc, {maxFret, span, limit})` | `chords.js:190` |
| `fingering(frets)` | `chords.js:161` |
| `inversionBasses(chord)` | `chords.js:141` |
| `identify(frets, {flats})`, `identifyNotes(notes, {flats})` | `chords.js:259`, `chords.js:264` |
| `tabSheet(columns)` | `chords.js:316` |

## App description and problems
`APKSoftapp.describe` is at `app.js:25`. Its problem codes are `bus_missing`, `broker_unreachable`, `bad_input` and `unsupported_browser`.

## `display.json`
`id` `AUDIO-GuitarChordTab`, `entry` `index.html`, `tech` `web`, `group` `Utilities`, `subGroup` `Instruments` (`display.json:7`).

## Tests
Run `npm test`. There are 9 tests (2026-12-24). Node 18 or later is necessary.

## Other exports (`chords.js`)
`STRING_NAMES` (`:19`), `ROOTS` (`:26`), `notePc` (`:74`), `prefersFlats` (`:83`), `pcName` (`:87`), `makeChord` (`:111`), `chordName` (`:127`), `degreeOf` (`:133`), `inversionOf` (`:146`), `inversionLabel` (`:150`), `shapeNotes` (`:156`), `windowStart` (`:247`), `shapeCode` (`:302`), `shapeNoteNames` (`:308`).

## Input forms and page contracts
| Contract | Kept at |
|---|---|
| Typed chord: `Root[#|b]` + suffix or alias + optional `/Bass` (`♭` and `♯` are accepted) | `chords.js:61`, `chords.js:95` |
| A follow message is used by `name`; if that does not parse, by `notes` | `app.js:358` |
| Palette and theme: `vendor/apk-contracts/apk-tokens.css`, `/FrontEnd/shared/apk-palette.css`, `APKSoftapp.inheritTheme()` | `index.html:16`, `app.js:24` |
| Bus helper `/FrontEnd/shared/apk-bus.js` (`window.APKBus`); connection by `APKSoftapp.bus({clientId})` | `index.html:114`, `app.js:385` |
| Class `apk-embedded` is set on `<html>` when the page is framed | `index.html:15` |
| `display.json` also has `name`, `icon`, `kind`, `class`, `role`, `stage` (`null`), `description`, `feeds` (empty) | `display.json:3` |

## Audit coverage
Line-by-line audit of 2026-12-24. Read: `index.html`, `app.js`, `chords.js`, `style.css`, `display.json`, `package.json`, `.gitignore`, `test/chords.test.js` (blank, brace-only and whole-line script comment lines were filtered out of the scripts). Not read: `vendor/`, `README.md`.
