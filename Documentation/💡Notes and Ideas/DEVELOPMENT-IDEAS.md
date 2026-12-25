# Development ideas — AUDIO.GuitarChordTab

These are directions that the code shows. They are not a plan. Plans live only in the root `roadmap.htm`.

- **Chords as a bus stream.** The app follows one chord source and says what it shows. Another instrument can listen to the same topic.
- **Theory without a page.** `chords.js` has no DOM. Another app can import it, and the tests hold it.
- **A scored search, not a chord dictionary.** `voicings` makes every shape and then ranks it. New chord types need one table row in `QUALITIES`.
- **Read the hand.** `identify` turns any fingers into names. The lowest note decides root position, inversion or slash bass.
- **Off the bench is normal.** The same page works with no broker and says so.
