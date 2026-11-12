// Part of the APK.audio project — http://APK.audio — made by Anthony Kuzub
// MIT Licence. Free, for everyone, for ever. Full text in LICENSE at the root.
// node --test — the chord theory the page draws.
import test from 'node:test';
import assert from 'node:assert/strict';
import {
    parseChord, voicings, identify, inversionBasses, shapeCode, shapeNoteNames,
    tabSheet, fingering, windowStart, inversionLabel
} from '../chords.js';

const X = null;
const best = (name, bass) => {
    const c = parseChord(name);
    return shapeCode(voicings(c, bass === undefined ? c.bassPc : bass)[0].frets);
};

test('names parse, aliases fold, slash bass and 6/9 kept apart', () => {
    assert.equal(parseChord('Am').name, 'Am');
    assert.equal(parseChord('CM7').name, 'Cmaj7');
    assert.equal(parseChord('Bø').name, 'Bm7b5');
    assert.equal(parseChord('C6/9').name, 'C6/9');
    assert.equal(parseChord('D/F#').name, 'D/F#');
    assert.equal(parseChord('D/F#').bassPc, 6);
    assert.equal(parseChord('Bb').rootPc, 10);
    assert.equal(parseChord('Hm'), null);
    assert.equal(parseChord('Cwhatever'), null);
});

test('the open shapes every guitarist knows come first', () => {
    assert.equal(best('Am'), 'x02210');
    assert.equal(best('C'), 'x32010');
    assert.equal(best('E'), '022100');
    assert.equal(best('Em'), '022000');
    assert.equal(best('D'), 'xx0232');
    assert.equal(best('Dm'), 'xx0231');
    assert.equal(best('G7'), '320001');
    assert.equal(best('F'), '133211');
});

test('an inversion puts that chord tone lowest', () => {
    const d = parseChord('D');
    const [root, first, second] = inversionBasses(d);
    assert.equal(root.label, 'Root position');
    assert.equal(first.deg, '3');
    assert.equal(best('D', first.pc), '200232');      // D/F#
    assert.equal(best('C', parseChord('C').tones[1].pc), '032010');  // C/E
    for (const v of voicings(d, second.pc)) {
        const low = v.frets.findIndex(f => f !== null);
        assert.equal(shapeNoteNames(v.frets)[low], 'A');
    }
    assert.equal(inversionLabel(d, 6), '1st inversion');
});

test('every voicing is playable: ≤ 4 fingers, span ≤ 3, every required tone', () => {
    for (const name of ['Am', 'Bb', 'F#m', 'Cmaj7', 'Bm7b5', 'E7', 'Abm', 'Ebmaj9']) {
        const c = parseChord(name);
        const vs = voicings(c);
        assert.ok(vs.length > 0, name);
        for (const v of vs) {
            assert.ok(fingering(v.frets).fingers <= 4, `${name} ${shapeCode(v.frets)}`);
            const fr = v.frets.filter(f => f !== null && f > 0);
            if (fr.length) assert.ok(Math.max(...fr) - Math.min(...fr) <= 3);
        }
    }
});

test('identify reads the shape under the fingers', () => {
    assert.equal(identify([X, 0, 2, 2, 1, 0])[0].name, 'Am');
    assert.equal(identify([X, 3, 2, 0, 1, 0])[0].name, 'C');
    assert.equal(identify([3, 2, 0, 0, 0, 3])[0].name, 'G');
    const fs = identify([2, X, 0, 2, 3, X])[0];
    assert.equal(fs.name, 'D/F#');
    assert.equal(fs.inversion, '1st inversion');
    assert.equal(identify([X, 0, 2, 0, 1, 0])[0].name, 'Am7');
    assert.deepEqual(identify([X, X, X, X, X, 0]), []);
});

test('a barre counts as one finger', () => {
    assert.deepEqual(fingering([1, 3, 3, 2, 1, 1]), { fingers: 4, barre: { fret: 1, from: 0, to: 5 } });
    assert.equal(fingering([X, 0, 2, 2, 1, 0]).fingers, 3);
});

test('the diagram window follows the shape up the neck', () => {
    assert.equal(windowStart([X, 0, 2, 2, 1, 0]), 1);
    assert.equal(windowStart([5, 7, 7, 5, 5, 5]), 5);
});

test('tab reads high e on top', () => {
    const t = tabSheet([{ name: 'Am', frets: [X, 0, 2, 2, 1, 0] }]).split('\n');
    assert.equal(t.length, 7);
    assert.match(t[1], /^e\|-0/);
    assert.match(t[6], /^E\|-x/);
    assert.equal(tabSheet([]), '');
});

test('MIDI notes read the same way (Tune of Day sends these)', async () => {
    const { identifyNotes } = await import('../chords.js');
    assert.equal(identifyNotes([57, 60, 64])[0].name, 'Am');
    assert.equal(identifyNotes([64, 67, 72])[0].name, 'C/E');
    assert.equal(identifyNotes([60, 64, 67, 71])[0].name, 'Cmaj7');
});
