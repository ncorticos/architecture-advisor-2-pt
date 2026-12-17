// The climate dome (Synthesis › Climate Analysis): renders on the student's model, reads three scales, day and night.
const L = require('./lib');
(async () => { const [file, study, out, lang, width] = process.argv.slice(2), b = await L.launch(), p = await L.page(b, file);
  await L.net(p, require("path").join(require("os").tmpdir(), "aa2-netcache"));
  if (width) await p.setViewportSize({ width:+width, height:900 });
  if (lang) { await p.evaluate(l => setLanguage(l), lang); await p.waitForTimeout(300); }
  await p.setInputFiles('#inpStudyFile', study); await p.waitForTimeout(2500);
  await p.evaluate(() => { const t = document.querySelector('.subtabs .tab[data-syn="l02"]'); if (t) t.click(); }); await p.waitForTimeout(800);
  const t0 = Date.now(); let ok = false;
  while (Date.now() - t0 < 240000) { ok = await p.evaluate(() => { const c = document.querySelector('.cdome .cdcards'); return !!c && !/…/.test(c.textContent); }); if (ok) break; await p.waitForTimeout(2000); }
  console.log('era', await p.evaluate(() => JSON.stringify(Object.values(CD_ERA).map(r => ({ p:r.pending, f:r.failed, e:r.err, pick:r.pick })))));
  console.log('data', ok ? 'ready' : 'NOT READY', ((Date.now() - t0) / 1000).toFixed(0) + ' s');
  const set = async (doy, h) => { await p.evaluate(([d, hh]) => { const r = document.querySelectorAll('.cdome input[type=range]'); r[0].value = d; r[0].dispatchEvent(new Event('input')); r[1].value = hh; r[1].dispatchEvent(new Event('input')); }, [doy, h]); await p.waitForTimeout(700); };
  const shot = async n => { const e = await p.$('.cdome'); console.log(n, JSON.stringify(await p.evaluate(() => [...document.querySelectorAll('.cdome .cdcards > div')].map(d => d.innerText.replace(/\n/g, ' | '))))); console.log('   head:', await p.evaluate(() => document.querySelector('.cdome > div').innerText.replace(/\n/g, ' / ')));
    if (out) await e.screenshot({ path:out + '-' + n + '.png' }); };
  await set(172, 14); await shot('day');
  await set(172, 23); await shot('night');
  const wet = await p.evaluate(() => { const Y = Object.values(CD_ERA)[0]; if (!Y || !Y.P) return null; let best = -1, bi = 0; for (let i = 0; i < 8760; i++) { const d = (i / 24 | 0) + 1; if ((d > 60 && d < 330) || !(Y.P[i] > best)) continue; best = Y.P[i]; bi = i; } return [(bi / 24 | 0) + 1, bi % 24 + 0.5, best]; });
  if (wet) { console.log('wettest winter hour', JSON.stringify(wet)); await set(wet[0], wet[1]); await shot('rain'); }
  const sn = await p.evaluate(() => { const Y = Object.values(CD_ERA)[0]; if (!Y || !Y.S) return null; let best = 0, bi = -1; for (let i = 0; i < 8760; i++) { const x = Y.S[i] + (Y.sd[i] > 1 ? 0.01 : 0); if (x > best && Y.T[i] < 2.5) { best = x; bi = i; } } return bi < 0 ? null : [(bi / 24 | 0) + 1, bi % 24 + 0.5, best]; });
  if (sn) { console.log('snowiest hour', JSON.stringify(sn)); await set(sn[0], sn[1]); await shot('snow'); }
  console.log('errors', p.errs.slice(0, 5)); await b.close(); })();
