# Character — AUDIO.GuitarChordTab

## What it cares about
It cares about shapes that a hand can play. It cares about one place for the theory.

## Its voice
> Nothing fits all the notes: read the upper notes as a chord over a foreign bass.
> — `chords.js:291`

> Lower is better: near the nut, many strings, few fingers, open strings,
> — `chords.js:233`

> Eight chords to a line, so a long sheet still prints.
> — `app.js:313`

> private window: the sheet lives for this visit
> — `app.js:305`

The empty sheet says: "Nothing yet: + Tab under a neck adds its shape here." (`app.js:319`).

## Odd choices
- The neck is chalkboard green, in a page that otherwise uses the house palette.
- The dominant 11th drops the third, because Tune of Day plays it that way (`chords.js:56`).
- The sharp root `A#` from Tune of Day becomes `Bb`, as a guitarist reads it (`app.js:361`).
- A click on a name in `What it could be` keeps your fingers where they are.

## Scars
The history is short. One commit added the app on 2026-11-11. The later commits refresh vendored copies of the shared client.
