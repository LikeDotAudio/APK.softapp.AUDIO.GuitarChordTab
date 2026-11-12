# AUDIO.GuitarChordTab architecture

## Using it

`display.json` declares the tile: id `AUDIO-GuitarChordTab`, *Guitar Chord Tab Maker*, 🎸,
Utilities → Instruments (beside Tune of Day). WEB.OsApi's `project_apps()` reads it. Open
`/APK:Softapps/AUDIO/AUDIO.GuitarChordTab/index.html` on the Storage-Portal (:8080) or from a checkout.

Pick or type a chord; the left neck shows it in root position, the right neck an inversion (its
buttons pick which). ◀ ▶ step through shapes, ▲ ▼ slide the frets shown, a tap on the neck places
or lifts a finger, a tap above the nut mutes or opens a string. *What it could be* names the
shape under the fingers. ♪ Strum plays it; + Tab / + Both add it to the tab sheet.

## Parts

| Part | File | What it holds |
|---|---|---|
| Theory | `chords.js` | `TUNING`, `QUALITIES`, `parseChord`, `voicings`, `fingering`, `inversionBasses`, `identify` / `identifyNotes`, `tabSheet` — pure |
| Page | `app.js` | the two cards, the SVG neck, taps, strum (Web Audio), the tab sheet, the bus |
| Look | `index.html`, `style.css` | house palette for the chrome; the neck is chalkboard green |
| SDK | `vendor/apk-contracts`, `vendor/apk-softapp`, `/FrontEnd/shared/apk-bus.js` | topics, problems, describe, bus |
| Tests | `test/chords.test.js` | `npm test` |

## Data flow

```
TIME.TuneOfDayMidi ──Gui/Chords/TuneOfDay/Now──▶ app.js onTuneOfDay ─▶ parseChord / identifyNotes ─▶ setChord
picker / typed name / tap ─▶ setChord / tap ─▶ voicings, identify ─▶ neckSvg ─▶ the two cards
                                                    └──▶ publish ──Gui/Chords/GuitarChordTab/Now──▶ anyone
+ Tab ─▶ sheet (localStorage) ─▶ tabSheet ─▶ Copy / Download .txt
```

Both topics are live (`gui` family, not retained): Tune of Day says each chord as it plays it, and
this page says what it shows whenever that changes.
