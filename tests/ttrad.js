// Openings close: a window and a door on the south, zoomed
const { chromium } = require('playwright'); const L = require('./lib');
(async () => {
  const [file, study, out] = process.argv.slice(2);
  const b = await chromium.launch({ executablePath:process.env.PW_CHROME }); const p = await b.newPage({ viewport:{ width:1400, height:1000 }, deviceScaleFactor:2 });
  const errs = []; p.on('pageerror', e => errs.push(String(e))); await p.route(/^https?:/, r => r.abort());
  await p.goto('file://' + file); await p.waitForTimeout(900);
  await p.setInputFiles('#inpStudyFile', __dirname + '/studies/' + study); await p.waitForTimeout(2500);
  await p.evaluate(() => { MODEL_ZOOM.view = 2.2; CAMS.view.az = 180 + MASS.rot - 180 + 90; CAMS.view.el = 12; });
  await L.tab(p, 'openings'); await p.waitForTimeout(1500);
  await p.evaluate(() => { try { refreshAll(); } catch (e) {} }); await p.waitForTimeout(1200);
  const h = await p.evaluateHandle(() => [...document.querySelectorAll('canvas')].find(c => c.getBoundingClientRect().width > 500 && c.offsetParent));
  await h.screenshot({ path:__dirname + '/out/' + out + '.png' });
  console.log('errors', errs.slice(0, 3)); await b.close();
})();
