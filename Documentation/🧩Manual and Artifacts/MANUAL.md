# Guitar Chord Tab Maker — user manual

## Purpose
The app draws a chord on a guitar neck with standard tuning (E A D G B E). It draws one inversion beside the chord. It names a shape that you make with your fingers. It writes shapes as text tab.

## Before you start
- Use a current browser.
- Use the portal for the bus. The app also works without the bus.

## Install and start
You install nothing. The Launch Pad files the tile as Utilities, Instruments.

To open the app alone, browse to `/APK:Softapps/AUDIO/AUDIO.GuitarChordTab/index.html`.

## How to operate
Show a chord:
1. Select a `Root` and a `Chord`, or type a name such as `Am7` or `D/F#`.
2. Press Enter after you type a name.
3. Click `1st`, `2nd` or `3rd` to set the lowest note of the right neck.
4. Click the left or right arrow to see a different shape.

Make your own shape:
1. Click a fret to put a finger on a string.
2. Click the same fret again to lift the finger.
3. Click above the nut to mute or open a string.
4. Click the up or down arrow to show different frets.
5. Read `What it could be`, and click a name to use it as the chord.

Keep tab:
1. Click `+ Tab` below a neck, or click `+ Both`.
2. Click `Copy` or `Download .txt`.
3. Click `Undo` to remove the last chord.

Follow another app:
1. Select `Follow Tune of Day`.
2. Start a loop in Tune of Day.

## The screen
![Am7 and its first inversion, with a tab sheet of two chords](../%F0%9F%93%B8Shots/AUDIO.GuitarChordTab-am7.png)

The left card shows the chord and the right card shows an inversion. A cross means a muted string. A ring means an open string. The gold dot is the lowest note. The line `x02010` gives the frets from low E to high e. The tab sheet is at the bottom.

The screenshot shows the tile without a broker, so the status says `bus lost`.

## Troubleshooting
| Problem | Cause | Action |
|---|---|---|
| The typed name turns red | The chord table has no such name | Use one of the 23 chord types |
| Status `standalone (no bus here)` | The bus script is not served | Nothing. The app works without it |
| Status `NO BUS` | The broker does not answer | Start the broker, then reload |
| `Follow Tune of Day` shows nothing | No chord has arrived | Start a loop in Tune of Day |
| A message says that Copy failed | The browser refused the clipboard | Use `Download .txt` |

## Limits
- Standard tuning only.
- A shape uses at most four fingers and four frets of reach. A barre counts as one finger.
- The list holds the best 40 shapes.
- The tab sheet stays in this browser.
- The tile synthesises the sound. It does not use a sampled guitar.
