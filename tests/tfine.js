// node trad2.js <app.html> <study> <out> [surr 0|1] : the radiation lens with an overhang on the south, summer noon, zoomed
const L = require('./lib'), { chromium } = require('playwright');
(async () => {
  const [file, study, out, surr] = process.argv.slice(2), b = await L.launch();
  const p = await b.newPage({ viewport:{ width:1400, height:1000 }, deviceScaleFactor:2 }); const errs = []; p.on('pageerror', e => errs.push(String(e)));
  await p.route(/^https?:/, r => r.abort()); await p.goto('file://' + file); await p.waitForTimeout(900);
  await p.setInputFiles('#inpStudyFile', __dirname + '/studies/' + study); await p.waitForTimeout(2500);
  await p.evaluate(s => { OPEN.S.ovD = 0.9; OPEN.S.ovN = 1; OPEN.W.finD = 0.5; OPEN.W.finN = 2; SF.sel.months = [5, 6, 7]; SF.sel.h = 10; SF.sel.surr = s !== '0'; }, surr);
  await L.tab(p, 'sunrad'); await p.waitForTimeout(3000);
  const t0 = Date.now(); await p.evaluate(() => { SF.sel.mode = 'day'; refreshAll(); }); await L.tab(p, 'sunrad'); await p.waitForTimeout(500); const td = Date.now() - t0;
  await p.evaluate(() => { SF.sel.mode = 'hour'; refreshAll(); }); await L.tab(p, 'sunrad'); await p.waitForTimeout(2500);
  const cv = await p.$('.stage canvas'); const bb = await cv.boundingBox();
  await p.screenshot({ path:__dirname + '/out/' + out + '.png', clip:{ x:bb.x + bb.width * 0.25, y:bb.y + bb.height * 0.2, width:bb.width * 0.5, height:bb.height * 0.55 } });
  const rows = await p.evaluate(() => [...document.querySelectorAll('table tr')].slice(0, 8).map(r => r.innerText.replace(/\s+/g, ' ')).join(' | '));
  console.log('day mode ms', td, '\n', rows.slice(0, 400)); console.log('errors', errs.slice(0, 3)); await b.close();
})();
