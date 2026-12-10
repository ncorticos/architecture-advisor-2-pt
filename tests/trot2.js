// Place: the rotation knob turns the building, Site sees the same angle, Undo turns it back. node trot2.js <url> <study> <shot> [lang]
const L = require('./lib');
(async () => { const [url, study, shot, lang] = process.argv.slice(2), b = await L.launch(), p = await b.newPage({ viewport:{ width:1400, height:1000 } }), errs = [];
  p.on('pageerror', e => errs.push(String(e))); await p.route(/^https?:\/\/(?!127\.0\.0\.1)/, r => r.abort());
  await p.goto(url); await p.waitForTimeout(900); await p.setInputFiles('#inpStudyFile', study); await p.waitForTimeout(2500);
  if (lang) await p.evaluate(l => setLanguage(l), lang);
  await L.tab(p, 'environment'); await p.waitForTimeout(800);
  const knob = () => p.evaluate(() => { const pn = PANELS.find(q => q.canvas && q.canvas.closest('#page-environment') && q.data && q.data.knob); if (!pn) return null;
    const r = pn.canvas.getBoundingClientRect(); return { x:r.left + pn.data.knob[0] * r.width / pn.W, y:r.top + pn.data.knob[1] * r.height / pn.H, cx:r.left + r.width / 2, cy:r.top + r.height / 2, rot:MASS.rot }; });
  const res = {};
  for (const view of [null, 'persp']) {
    if (view) await p.evaluate(() => { const b = [...document.querySelectorAll('#page-environment button')].find(x => /Perspective|Perspetiva|Perspektywa/.test(x.textContent)); b && b.click(); });
    await p.waitForTimeout(500); const k = await knob();
    await p.mouse.move(k.x, k.y); await p.mouse.down();
    const dx = k.x - k.cx, dy = k.y - k.cy; for (let i = 1; i <= 12; i++) { const a = i / 12 * Math.PI / 2; await p.mouse.move(k.cx + dx * Math.cos(a) - dy * Math.sin(a), k.cy + dx * Math.sin(a) + dy * Math.cos(a)); }
    await p.mouse.up(); await p.waitForTimeout(400);
    res[view || 'iso'] = [k.rot, await p.evaluate(() => MASS.rot)];
    const kk = await knob(); await p.screenshot({ path:shot.replace('.png', '-' + (view || 'iso') + '.png'), clip:{ x:kk.x - 160, y:kk.y - 160, width:320, height:320 } });
  }
  await L.tab(p, 'site'); await p.waitForTimeout(600);
  res.site = await p.evaluate(() => MASS.rot);
  await p.evaluate(() => undoGo(-1)); await p.waitForTimeout(800); res.undo = await p.evaluate(() => MASS.rot);
  console.log(JSON.stringify(res), 'errors', errs.slice(0, 4)); await b.close(); })();
