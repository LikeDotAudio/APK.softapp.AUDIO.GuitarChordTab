// Part of the APK.audio project — http://APK.audio — made by Anthony Kuzub
// MIT Licence. Free, for everyone, for ever. Full text in LICENSE at the root.
/* app.js — the Guitar Chord Tab Maker page. The theory is chords.js; this file
   draws it, takes taps on the neck, strums, keeps the tab sheet, and talks to
   the bench through the SDK (window.APKSoftapp / APKContracts): it follows Tune
   of Day on Gui/Chords/TuneOfDay/Now and says what it shows on
   Gui/Chords/GuitarChordTab/Now. Off the bench it is the same page with no bus. */
import {
    ROOTS, QUALITIES, TUNING, parseChord, makeChord, voicings, inversionBasses, inversionLabel,
    identify, identifyNotes, windowStart, shapeCode, shapeNoteNames, degreeOf, fingering,
    tabSheet, pcName, prefersFlats
} from './chords.js';

const S = window.APKSoftapp || null;
const C = window.APKContracts || null;
const $ = (sel, el = document) => el.querySelector(sel);
const esc = (s) => (S ? S.esc(s) : String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])));
const SHEET_KEY = 'apk.guitar-chord-tab.sheet';
const ROWS = 5;

const TOPIC_IN = C ? C.Topics.gui.topic(['Chords', 'TuneOfDay', 'Now']) : null;
const TOPIC_OUT = C ? C.Topics.gui.topic(['Chords', 'GuitarChordTab', 'Now']) : null;

S && S.inheritTheme && S.inheritTheme();
S && S.describe && S.describe({
    name: 'Guitar Chord Tab Maker',
    does: 'A chord drawn on a standard-tuned guitar neck (E A D G B E) with one of its inversions right beside it; put fingers on the neck and it says what the chord could be; add shapes to a tab sheet.',
    inputs: [
        { name: 'Chord', from: 'the Root and Chord pickers, or a typed name (Am7, D/F#, Bb6/9)' },
        { name: 'Fingers', from: 'taps on either neck: a fret places a finger, above the nut mutes or opens a string' },
        { name: "Tune of Day's chord", from: 'Tune of Day, each chord as it plays (Follow Tune of Day on)', kind: 'bus', topic: TOPIC_IN || 'APK.audio/Gui/Chords/TuneOfDay/Now' }
    ],
    outputs: [
        { name: 'Shown chord', to: 'anyone listening: name, shape and inversion of both necks', kind: 'bus', topic: TOPIC_OUT || 'APK.audio/Gui/Chords/GuitarChordTab/Now' },
        { name: 'Sound', to: "this browser's audio output (♪ Strum)", kind: 'audio' },
        { name: 'Tab sheet', to: 'Copy (clipboard) or Download .txt (guitar-tab-<time>.txt); kept in this browser', kind: 'file' }
    ],
    controls: [
        { name: 'Root / Chord / typed name', how: 'pick or type the chord; both necks redraw' },
        { name: 'Inversion buttons', how: 'Root, 1st, 2nd, 3rd: which chord tone the right-hand neck puts lowest' },
        { name: '◀ ▶', how: 'step through every playable shape, easiest first' },
        { name: '▲ ▼', how: 'slide the five frets shown up or down the neck to place fingers higher' },
        { name: 'What it could be', how: 'click a reading to make it the chord (keeps your fingers)' },
        { name: '+ Tab / + Both / Undo / Copy / Download / Clear', how: 'build and take away the tab sheet' },
        { name: 'Follow Tune of Day', how: 'on: each chord Tune of Day plays becomes the chord here' }
    ],
    problems: ['bus_missing', 'broker_unreachable', 'bad_input', 'unsupported_browser']
});

/* ───────────── state ───────────── */
const state = {
    chord: makeChord('A', 'm'),
    dots: 'deg',
    follow: false,
    cards: {
        chord: { frets: null, list: [], idx: 0, start: 1, custom: false, read: [] },
        inv: { frets: null, list: [], idx: 0, start: 1, custom: false, read: [], n: 1 }
    }
};
let sheet = loadSheet();
let link = null;

/* ───────────── pickers ───────────── */
const rootEl = $('#root'), qualityEl = $('#quality'), typedEl = $('#typed');
rootEl.innerHTML = ROOTS.map(r => `<option>${esc(r)}</option>`).join('');
qualityEl.innerHTML = QUALITIES.map(q => `<option value="${esc(q.suffix)}">${esc(q.suffix || 'maj')} — ${esc(q.name)}</option>`).join('');
rootEl.addEventListener('change', () => setChord(makeChord(rootEl.value, qualityEl.value)));
qualityEl.addEventListener('change', () => setChord(makeChord(rootEl.value, qualityEl.value)));
typedEl.addEventListener('keydown', (e) => {
    if (e.key !== 'Enter') return;
    const c = parseChord(typedEl.value);
    typedEl.classList.toggle('bad', !c);
    if (!c) { S && S.log && S.log('warn', `Not a chord this app knows: ${typedEl.value}`, { code: 'bad_input' }); return; }
    setChord(c);
});
$('#dots').addEventListener('change', (e) => { state.dots = e.target.value; drawAll(); });
$('#follow').addEventListener('change', (e) => { state.follow = e.target.checked; followLine(); });

/** A new chord: both necks go back to their best shapes. A slash bass picks the inversion. */
function setChord(chord, { keepChordShape = false } = {}) {
    if (!chord) return;
    state.chord = chord;
    rootEl.value = ROOTS.includes(chord.root) ? chord.root : ROOTS[chord.rootPc];
    qualityEl.value = chord.quality.suffix;
    const invs = inversionBasses(chord);
    const slashN = invs.findIndex(b => b.pc === chord.bassPc);
    const inv = state.cards.inv;
    if (slashN > 0) inv.n = slashN;
    if (inv.n >= invs.length) inv.n = 1;
    const plain = makeChord(chord.root, chord.quality);
    state.chord = plain;
    if (!keepChordShape) fill('chord', plain.rootPc);
    fill('inv', invs[inv.n] ? invs[inv.n].pc : plain.rootPc);
    drawAll();
}

/** A card's shapes for the bass `pc`, the best one on the neck. */
function fill(which, pc) {
    const card = state.cards[which];
    card.list = voicings(state.chord, pc);
    card.idx = 0;
    card.custom = false;
    card.frets = card.list.length ? card.list[0].frets.slice() : [null, null, null, null, null, null];
    card.start = windowStart(card.frets, ROWS);
}

/* ───────────── drawing a neck ───────────── */
const G = { left: 46, top: 58, sx: 34, sy: 34, w: 300, h: 290 };
function stringX(s) { return G.left + s * G.sx; }
function rowY(r) { return G.top + r * G.sy; }

function neckSvg(which) {
    const card = state.cards[which];
    const { frets, start } = card;
    const bassString = frets.findIndex(f => f !== null);
    const parts = [];
    parts.push(`<text class="title" x="${G.w / 2}" y="20" text-anchor="middle">GUITAR</text>`);
    // Frets (horizontal) and strings (vertical).
    for (let r = 0; r <= ROWS; r++) parts.push(`<line class="grid" x1="${stringX(0)}" y1="${rowY(r)}" x2="${stringX(5)}" y2="${rowY(r)}"/>`);
    for (let s = 0; s < 6; s++) parts.push(`<line class="grid" x1="${stringX(s)}" y1="${rowY(0)}" x2="${stringX(s)}" y2="${rowY(ROWS)}"/>`);
    if (start === 1) parts.push(`<line class="nut" x1="${stringX(0)}" y1="${rowY(0)}" x2="${stringX(5)}" y2="${rowY(0)}"/>`);
    else parts.push(`<text class="fr" x="${stringX(0) - 10}" y="${rowY(0) + G.sy / 2 + 4}">${start}fr</text>`);
    // Above the nut: o open, x muted.
    for (let s = 0; s < 6; s++) {
        const x = stringX(s), y = rowY(0) - 16;
        if (frets[s] === null) parts.push(`<path class="mark-x" d="M${x - 6} ${y - 6}L${x + 6} ${y + 6}M${x + 6} ${y - 6}L${x - 6} ${y + 6}"/>`);
        else if (frets[s] === 0) parts.push(`<circle class="mark" cx="${x}" cy="${y}" r="6"/>`);
        parts.push(`<rect class="hit" data-s="${s}" data-r="-1" x="${x - G.sx / 2}" y="${y - 14}" width="${G.sx}" height="26"/>`);
    }
    // A barre, drawn as one bar under its dots.
    const { barre } = fingering(frets);
    if (barre && barre.fret >= start && barre.fret < start + ROWS) {
        const y = rowY(barre.fret - start) + G.sy / 2;
        parts.push(`<rect class="barre" x="${stringX(barre.from) - 11}" y="${y - 11}" width="${stringX(barre.to) - stringX(barre.from) + 22}" height="22" rx="11"/>`);
    }
    // Hit cells, then the dots on top.
    for (let s = 0; s < 6; s++) for (let r = 0; r < ROWS; r++) {
        parts.push(`<rect class="hit" data-s="${s}" data-r="${r}" x="${stringX(s) - G.sx / 2}" y="${rowY(r)}" width="${G.sx}" height="${G.sy}"/>`);
    }
    for (let s = 0; s < 6; s++) {
        const f = frets[s];
        if (f === null || f === 0 || f < start || f >= start + ROWS) continue;
        const x = stringX(s), y = rowY(f - start) + G.sy / 2;
        parts.push(`<circle class="dot${s === bassString ? ' bass' : ''}" cx="${x}" cy="${y}" r="11"/>`);
        const label = dotLabel(which, s, f);
        if (label) parts.push(`<text class="dot-label" x="${x}" y="${y}">${esc(label)}</text>`);
    }
    // Note names under the strings (and an x under a muted one).
    const names = shapeNoteNames(frets, state.chord.flats);
    for (let s = 0; s < 6; s++) {
        parts.push(`<text class="note" x="${stringX(s)}" y="${rowY(ROWS) + 26}">${frets[s] === null ? '×' : esc(names[s])}</text>`);
    }
    return `<svg viewBox="0 0 ${G.w} ${G.h}" role="img" aria-label="${esc(shapeCode(frets))}">${parts.join('')}</svg>`;
}

function dotLabel(which, s, f) {
    if (state.dots === 'none') return '';
    const pc = TUNING[s] + f;
    if (state.dots === 'note') return pcName(pc, state.chord.flats);
    const card = state.cards[which];
    const reading = card.custom ? card.read[0] && card.read[0].chord : state.chord;
    return reading ? degreeOf(reading, pc) : '';
}

/* ───────────── a card ───────────── */
function drawCard(which) {
    const el = which === 'chord' ? $('#cardChord') : $('#cardInv');
    const card = state.cards[which];
    card.read = identify(card.frets, { flats: state.chord.flats });
    const bassString = card.frets.findIndex(f => f !== null);
    const bassPc = bassString < 0 ? null : (TUNING[bassString] + card.frets[bassString]) % 12;
    let name, inv;
    if (card.custom) {
        name = card.read[0] ? card.read[0].name : '?';
        inv = card.read[0] ? card.read[0].inversion : 'not a chord this app knows';
    } else {
        name = bassPc === null ? state.chord.name : state.chord.root + state.chord.quality.suffix + (bassPc === state.chord.rootPc ? '' : '/' + pcName(bassPc, state.chord.flats));
        inv = bassPc === null ? '' : inversionLabel(state.chord, bassPc);
    }
    $('.name', el).textContent = name;
    $('.inv', el).textContent = inv + (card.custom ? ' · your shape' : '');
    $('.neck', el).innerHTML = neckSvg(which);
    $('.shape', el).textContent = shapeCode(card.frets);
    $('.count', el).textContent = card.list.length ? `${card.custom ? '–' : card.idx + 1} / ${card.list.length}` : 'no shape';
    const ol = $('.could ol', el);
    ol.innerHTML = card.read.length
        ? card.read.slice(0, 6).map((r, i) => `<li data-i="${i}">${esc(r.name)} <small>${esc(r.inversion)}${r.omitted.length ? ' · no ' + esc(r.omitted.join(', ')) : ''} · ${esc(r.chord.quality.name)}</small></li>`).join('')
        : '<li class="none">Fewer than two notes, or no chord in the table fits.</li>';
    if (which === 'chord') {
        const r = inversionBasses(state.chord)[0];
        $('.chips', el).innerHTML = `<button type="button" class="on" title="Root position: the root (${esc(pcName(r.pc, state.chord.flats))}) lowest">Root · ${esc(pcName(r.pc, state.chord.flats))}</button>`;
    } else {
        const chips = inversionBasses(state.chord).slice(1);
        $('.chips', el).innerHTML = chips.map(b =>
            `<button type="button" data-n="${b.n}" class="${b.n === card.n ? 'on' : ''}" title="${esc(b.label)}: the ${esc(b.deg)} (${esc(pcName(b.pc, state.chord.flats))}) lowest">${esc(b.short)} · ${esc(pcName(b.pc, state.chord.flats))}</button>`).join('')
            || '<span class="muted">This chord has no inversion.</span>';
    }
}

function drawAll() {
    drawCard('chord');
    drawCard('inv');
    drawSheet();
    publish();
}

function wireCard(which, el) {
    const card = () => state.cards[which];
    el.addEventListener('click', (e) => {
        const hit = e.target.closest('.hit');
        if (hit) return tap(which, +hit.dataset.s, +hit.dataset.r);
        const li = e.target.closest('.could li[data-i]');
        if (li) {
            const r = card().read[+li.dataset.i];
            if (!r) return;
            // Make the reading the chord, but keep the fingers this card has.
            const keep = card().frets.slice(), keepStart = card().start;
            setChord(r.chord, { keepChordShape: which === 'chord' });
            if (which === 'chord') { const c = card(); c.frets = keep; c.start = keepStart; c.custom = true; c.list = voicings(state.chord, state.chord.rootPc); drawAll(); }
            return;
        }
        const chip = e.target.closest('.chips button[data-n]');
        if (chip) {
            const c = card();
            c.n = +chip.dataset.n;
            fill('inv', inversionBasses(state.chord)[c.n].pc);
            drawAll();
            return;
        }
        const btn = e.target.closest('button[data-act]');
        if (!btn) return;
        const c = card();
        switch (btn.dataset.act) {
            case 'prev': case 'next': {
                if (!c.list.length) return;
                const step = btn.dataset.act === 'next' ? 1 : -1;
                c.idx = c.custom ? 0 : (c.idx + step + c.list.length) % c.list.length;
                c.custom = false;
                c.frets = c.list[c.idx].frets.slice();
                c.start = windowStart(c.frets, ROWS);
                break;
            }
            case 'up': c.start = Math.max(1, c.start - 1); break;
            case 'down': c.start = Math.min(20, c.start + 1); break;
            case 'reset':
                fill(which, which === 'chord' ? state.chord.rootPc : inversionBasses(state.chord)[c.n].pc);
                break;
            case 'strum': strum(c.frets); return;
            case 'add': addToSheet(which); return;
        }
        drawAll();
    });
}

/** A tap: a fret places the finger on that string (again lifts it, to open); above the nut toggles open ↔ muted. */
function tap(which, s, r) {
    const c = state.cards[which];
    if (r < 0) c.frets[s] = c.frets[s] === null ? 0 : null;
    else {
        const f = c.start + r;
        c.frets[s] = c.frets[s] === f ? 0 : f;
    }
    c.custom = true;
    drawAll();
}

wireCard('chord', $('#cardChord'));
wireCard('inv', $('#cardInv'));

/* ───────────── strum (Web Audio, plucked strings, no samples) ───────────── */
let audio = null;
function strum(frets) {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) { S && S.showProblem && S.showProblem('unsupported_browser', { detail: 'no Web Audio in this browser' }); return; }
    audio = audio || new Ctx();
    if (audio.state === 'suspended') audio.resume();
    const t0 = audio.currentTime + 0.02;
    const out = audio.createGain();
    out.gain.value = 0.18;
    out.connect(audio.destination);
    let i = 0;
    frets.forEach((f, s) => {
        if (f === null) return;
        const t = t0 + (i++) * 0.035;
        const hz = 440 * Math.pow(2, (TUNING[s] + f - 69) / 12);
        const osc = audio.createOscillator(), lp = audio.createBiquadFilter(), g = audio.createGain();
        osc.type = 'sawtooth';
        osc.frequency.value = hz;
        lp.type = 'lowpass';
        lp.frequency.setValueAtTime(Math.min(8000, hz * 8), t);
        lp.frequency.exponentialRampToValueAtTime(Math.max(200, hz * 1.5), t + 0.6);
        g.gain.setValueAtTime(0.0001, t);
        g.gain.exponentialRampToValueAtTime(1, t + 0.005);
        g.gain.exponentialRampToValueAtTime(0.0001, t + 2.2);
        osc.connect(lp).connect(g).connect(out);
        osc.start(t);
        osc.stop(t + 2.3);
    });
}

/* ───────────── the tab sheet ───────────── */
function loadSheet() {
    try { const v = JSON.parse(localStorage.getItem(SHEET_KEY) || '[]'); return Array.isArray(v) ? v : []; } catch { return []; }
}
function keepSheet() { try { localStorage.setItem(SHEET_KEY, JSON.stringify(sheet)); } catch { /* private window: the sheet lives for this visit */ } }
function addToSheet(which) {
    const c = state.cards[which];
    sheet.push({ name: $('.name', which === 'chord' ? $('#cardChord') : $('#cardInv')).textContent, frets: c.frets.slice() });
    keepSheet();
    drawSheet();
}
function sheetText() {
    // Eight chords to a line, so a long sheet still prints.
    const rows = [];
    for (let i = 0; i < sheet.length; i += 8) rows.push(tabSheet(sheet.slice(i, i + 8)));
    return rows.join('\n\n');
}
function drawSheet() {
    $('#tab').textContent = sheet.length ? sheetText() : 'Nothing yet: + Tab under a neck adds its shape here.';
    $('#sheetCount').textContent = sheet.length ? `${sheet.length} chord${sheet.length === 1 ? '' : 's'}` : '';
}
$('#both').addEventListener('click', () => { addToSheet('chord'); addToSheet('inv'); });
$('#undo').addEventListener('click', () => { sheet.pop(); keepSheet(); drawSheet(); });
$('#clear').addEventListener('click', () => { if (!sheet.length || confirm('Empty the tab sheet?')) { sheet = []; keepSheet(); drawSheet(); } });
$('#copy').addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(sheetText()); flash($('#copy'), 'Copied'); }
    catch (err) { S && S.showProblem ? S.showProblem(err, { subject: 'Copy tab' }) : alert('Copy failed: ' + err); }
});
$('#save').addEventListener('click', () => {
    const blob = new Blob([sheetText() + '\n'], { type: 'text/plain' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `guitar-tab-${new Date().toISOString().slice(0, 16).replace(/[:T]/g, '-')}.txt`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
});
function flash(btn, text) { const was = btn.textContent; btn.textContent = text; setTimeout(() => { btn.textContent = was; }, 1200); }

/* ───────────── the bus ───────────── */
const statusEl = $('#status');
let lastHeard = null;
function followLine() {
    const el = $('#followLine');
    if (!state.follow) { el.textContent = ''; return; }
    el.textContent = ' · ' + (lastHeard
        ? `following Tune of Day: ${lastHeard.name || '?'}${lastHeard.key ? ' in ' + lastHeard.key : ''}${lastHeard.steps ? ` (bar ${lastHeard.step + 1} of ${lastHeard.steps})` : ''}`
        : 'following Tune of Day: nothing heard yet (start a loop there)');
}

/** Tune of Day's chord: by name when the table knows it, else read from its notes. */
function onTuneOfDay(text) {
    let msg;
    try { msg = typeof text === 'string' ? JSON.parse(text) : text; } catch { return; }
    if (!msg || typeof msg !== 'object') return;
    lastHeard = msg;
    followLine();
    if (!state.follow) return;
    const byName = msg.name ? parseChord(msg.name) : null;
    const byNotes = !byName && Array.isArray(msg.notes) ? identifyNotes(msg.notes)[0] : null;
    const heard = byName || (byNotes && byNotes.chord);
    // Tune of Day spells every root with a sharp; respell it as the picker does (A# → Bb).
    const chord = heard && makeChord(ROOTS[heard.rootPc], heard.quality, heard.bassPc === heard.rootPc ? null : pcName(heard.bassPc, prefersFlats(ROOTS[heard.rootPc])));
    if (chord && chord.name !== state.chord.name) setChord(chord);
}

let lastSent = '';
function publish() {
    if (!link || !TOPIC_OUT) return;
    const body = {
        chord: state.chord.name,
        tuning: 'EADGBE',
        shape: shapeCode(state.cards.chord.frets),
        shown: $('#cardChord .name').textContent,
        inversion: { name: $('#cardInv .name').textContent, label: $('#cardInv .inv').textContent, shape: shapeCode(state.cards.inv.frets) }
    };
    const text = JSON.stringify(body);
    if (text === lastSent) return;
    lastSent = text;
    link.publish(TOPIC_OUT, text);
}

function connect() {
    if (!S || typeof S.bus !== 'function' || !C) { statusEl.textContent = 'no SDK — standalone'; return; }
    statusEl.textContent = 'bus…';
    S.bus({ clientId: 'guitar-chord-tab-' + Math.random().toString(16).slice(2) }).then((l) => {
        if (!l) {
            statusEl.textContent = window.APKBus ? 'NO BUS — broker unreachable' : 'standalone (no bus here)';
            if (window.APKBus) S.showProblem('broker_unreachable', { onRetry: () => location.reload() });
            return;
        }
        link = l;
        const say = () => { statusEl.textContent = link.connected ? 'bus ✓' : 'bus lost — retrying'; };
        link.on('connect', say).on('close', say);
        say();
        link.subscribe(TOPIC_IN, (topic, text) => onTuneOfDay(text));
        publish();
    });
}

setChord(state.chord);
connect();
