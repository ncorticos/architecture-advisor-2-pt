# Regression tests (Playwright)

`npm i playwright`, then from this folder:

- `node check.js ../index.html <pt|pl> before.json` on the old version, the same on the new, then `python3 diff.py before.json after.json`: every saved study in `studies/` opened, every page built, every score and every opening on every wall compared. No output under a study = identical.
- `node tabs.js <pt.html> <pl.html>`: every page in several places and both methods, page errors reported.
- `node twall.js ../index.html <study> [PT|PL]` (env `FACE`, `FK` for another side): picking a wall, adding, spacing, save and reopen, back to one wall.
- `node gen.js <pt.html> <pl.html>`: writes the saved studies again from a version.

## Run on every pull request

- `sh regress.sh <pt|pl>`: every saved study opened and compared with the committed `baseline-<app>.json`; exit 1 on any change. `.github/workflows/regress.yml` runs it on each pull request. After an intended change, write the baseline again (`node check.js "$PWD/../index.html" <app> baseline-<app>.json`) and commit it with the change.

## PT and PL kept together (both repositories checked out side by side)

- `python3 drift.py <pt.html> <pl.html> [-v]`: the shared code compared declaration by declaration — identical, differing (the 1–2-line differences are the likeliest fix carried to one side only), and each side's own.
- `node tl10n.js <pl.html> <pt.html> <out.json>`: the English left on the PL pages.
