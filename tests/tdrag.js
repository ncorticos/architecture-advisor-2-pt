const L = require('./lib'), path = require('path');
const drag = p => p.evaluate(async () => { const c = [...document.querySelectorAll('canvas')].filter(x => x.offsetParent).sort((a, b) => b.width * b.height - a.width * a.height)[0], r = c.getBoundingClientRect();
  const ev = (ty, x) => c.dispatchEvent(new PointerEvent(ty, { pointerId: 1, clientX: r.left + x, clientY: r.top + r.height / 2, bubbles: true, buttons: 1 }));
  const fr = () => new Promise(res => requestAnimationFrame(() => requestAnimationFrame(res)));
  ev('pointerdown', 200); const T = [];
  for (let k = 1; k <= 12; k++) { const t0 = performance.now(); ev('pointermove', 200 + k * 15); await fr(); T.push(performance.now() - t0); }
  ev('pointerup', 380); T.sort((a, b) => a - b); return 'median ' + T[6].toFixed(0) + ' ms, worst ' + T[11].toFixed(0) + ' ms per frame'; });
(async () => {
  const [file, study] = process.argv.slice(2), b = await L.launch(), p = await L.page(b, file);
  await p.setInputFiles('#inpStudyFile', __dirname + '/studies/' + study); await p.waitForTimeout(2500);
  for (const k of ['sunrad', 'daylight']) { await L.tab(p, k); await p.waitForTimeout(800); console.log('plan', k, await drag(p)); }
  await p.setInputFiles('#inpModelFile', path.join(__dirname, 'out', 'dome.obj')); await p.waitForTimeout(800);
  await p.evaluate(() => document.querySelector('#btnImportAdopt').click());
  for (const k of ['sunrad', 'daylight']) { await L.tab(p, k); await p.waitForTimeout(1500); console.log('dome', k, await drag(p)); }
  await p.setInputFiles('#inpModelFile', path.join(__dirname, 'out', 'imp.obj')); await p.waitForTimeout(800);
  await p.evaluate(() => document.querySelector('#btnImportAdopt').click());
  await L.tab(p, 'sunrad'); await p.waitForTimeout(1500); console.log('box+tower sunrad', await drag(p));
  console.log('errors', p.errs.slice(0, 4)); await b.close();
})();
