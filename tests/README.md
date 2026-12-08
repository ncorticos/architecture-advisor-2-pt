# Regression tests (Playwright)

`npm i playwright`, then from this folder:

- `node check.js ../index.html <pt|pl> before.json` on the old version, the same on the new, then `python3 diff.py before.json after.json`: every saved study in `studies/` opened, every page built, every score and every opening on every wall compared. No output under a study = identical.
- `node tabs.js <pt.html> <pl.html>`: every page in several places and both methods, page errors reported.
- `node twall.js ../index.html <study> [PT|PL]` (env `FACE`, `FK` for another side): picking a wall, adding, spacing, save and reopen, back to one wall.
- `node gen.js <pt.html> <pl.html>`: writes the saved studies again from a version.
