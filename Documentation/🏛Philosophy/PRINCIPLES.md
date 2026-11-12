# AUDIO.GuitarChordTab principles

AUDIO.GuitarChordTab is the Guitar Chord Tab Maker: a chord drawn on a standard-tuned guitar
neck (E A D G B E) with one of its inversions right beside it. It exists so the chords Tune of
Day shows on its keyboard can be played on a guitar, and so any chord shape can be named and
written down as tab.

## The rules it keeps

1. **The chord and its inversion are side by side.** Two cards in `.pair`: the chord (root in the
   bass) and an inversion (the 1st, 2nd, 3rd… chord tone in the bass, `inversionBasses`).
2. **Tuning is shown, never assumed silently.** The page says *E A D G B E* and every neck names
   each string's note under it (`shapeNoteNames`). `TUNING` in `chords.js` is the one place it lives.
3. **Only playable shapes.** `voicings` keeps fretted notes within four frets, at most four
   fingers with a barre counted once (`fingering`), every chord tone (a perfect 5th may drop) and
   at most one muted string above the bass. Best first: near the nut, more strings, fewer fingers.
4. **The fingers say what the chord is.** A tapped shape is read back (`identify`): every chord in
   the table whose tones are exactly the notes sounding, with the lowest note deciding root
   position, inversion or slash bass. Nothing is guessed past the table.
5. **The bus is the SDK's.** Topics come from `APKContracts.Topics.gui.topic`; the link is
   `APKSoftapp.bus()`; failures are `showProblem` cards with catalogue codes; the ? panel is
   `describe()`. No hand-written topic, no broker address.
6. **Theory is a pure, tested module.** `chords.js` has no DOM; `npm test` holds it.
7. **The sheet is the user's.** The tab sheet lives in this browser (localStorage, wrapped in
   try/catch) and leaves only by Copy or Download — nothing is sent anywhere.
