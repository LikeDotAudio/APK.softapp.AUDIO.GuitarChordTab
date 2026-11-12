# AUDIO.GuitarChordTab delivery

AUDIO.GuitarChordTab is static files, served as they sit in the tree.

- **Repository:** https://github.com/LikeDotAudio/APK.softapp.AUDIO.GuitarChordTab (private). A
  submodule of the APK.audio monorepo at `PODS/POD.THIN/Softapps/AUDIO/AUDIO.GuitarChordTab`.
- **Build:** none.
- **Images:** `PODS/POD.THIN/WEB.Frontend-Assets/Docker/Dockerfile` copies the whole
  `PODS/POD.THIN/Softapps` tree; the Storage-Portal (:8080) proxies `/APK:Softapps/` to it.
- **Where it lands:** `/APK:Softapps/AUDIO/AUDIO.GuitarChordTab/index.html`. No container, port,
  volume or config of its own.
- **After an edit:** `up-stack.sh WEB.Frontend-Assets`, commit here, bump the pointer in APK.audio.
- **Tested:** `npm test` (9 cases). Driven in headless Chrome on 2026-11-11: typed C, added both
  necks to the sheet, tapped fret 3 on low E and the chord read back as C/G 2nd inversion; with
  the real broker, Tune of Day's 4-bar loop drove the necks (A#9 → Bb9, Cmaj9) bar by bar.
- **Vendor:** `vendor/apk-softapp` and `vendor/apk-contracts` are copied from TIME.TuneOfDayMidi's
  current copies (`vendor_contract_web.py --check` / `vendor_shared_web.py --check` ok).

## Delivered 2026-11-11

From this repository's own commits (the commit message is the record):

- re-vendor apk-contracts web bundle: contracts 2.4.0 retires APK.audio/Tests/{suite} (ROAD-3729) (`8c71c33`)

## Delivered 2026-11-12

From this repository's own commits (the commit message is the record):

- vendor: apk-contracts re-vendored (contracts gained the youtube_audio problem codes, root f013ba68a) (`3c0e031`)
- vendor/apk-contracts: refresh to contracts/generated/web after ROAD-3759 (contracts split; CHAT_TOPIC origin note) (`a536b3e`)
- vendor: apk-softapp / apk-table re-joined from their parts (one GENERATED banner line; ROAD-3762) (`e00a586`)
