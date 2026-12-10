// the Synthesis hourly carpet and seasonal wind roses: the hours arrive, the carpet is drawn, each rose adds to 100 %
const L = require('./lib');
(async () => { const [file, study, shot, lang] = process.argv.slice(2), b = await L.launch(), p = await L.page(b, file);
  await p.unrouteAll(); await p.goto('file://' + file); await p.waitForTimeout(900);
  await p.setInputFiles('#inpStudyFile', study); await p.waitForTimeout(2500);
  if (lang) await p.evaluate(l => setLanguage(l), lang);
  await L.tab(p, 'synthesis');
  for (let i = 0; i < 200; i++) { const ok = await p.evaluate(() => { const d = document.querySelector('.synhc'); return !!d && (!!d.querySelector('.synhc-roses') || /ERA5\)?: /.test(d.textContent)); }); if (ok) break; await p.waitForTimeout(1500); }
  const r = await p.evaluate(() => { const d = document.querySelector('.synhc'); if (!d) { const g = synClim(STATE.site), h = synHours(STATE.site); return { noblock:1, site:[STATE.site.lat, STATE.site.lon], g:[g.pending, g.failed, g.err, !!g.M], h:[h.pending, h.failed, h.err, h.n] }; }
    const Hr = synHours(STATE.site), G = synClim(STATE.site), out = { st:[Hr.pending, Hr.failed, Object.keys(Hr).join(), Hr.err], txt:d.textContent.slice(0, 120), n:Hr.n, img:d.querySelectorAll('svg image').length, roses:d.querySelectorAll('.synhc-roses svg').length, cap:[...d.querySelectorAll('.synhc-roses > div > div')].map(x => x.textContent) };
    out.sums = [[11, 0, 1], [2, 3, 4], [5, 6, 7], [8, 9, 10]].map(m => { const R = hcRoseData(Hr, m, 'all'); return +(R.calm + R.tot.reduce((a, x) => a + x, 0)).toFixed(1); });
    const g = hcGrid(Hr, 't', G.P); let jan = 0, jul = 0; for (let h = 0; h < 24; h++) { jan += g[15 * 24 + h]; jul += g[196 * 24 + h]; } out.jan15 = +(jan / 24).toFixed(1); out.jul15 = +(jul / 24).toFixed(1);
    out.nan = g.filter(x => !isFinite(x)).length; return out; });
  console.log(JSON.stringify(r));
  const el = await p.$('.synhc'); if (el) { await el.scrollIntoViewIfNeeded(); await el.screenshot({ path:shot }); }
  for (const k of ['ws', 'night']) await p.evaluate(k => { const b = document.querySelector('.synhc button[data-k="' + k + '"]'); b && b.click(); }, k);
  await p.waitForTimeout(400); if (el) await (await p.$('.synhc')).screenshot({ path:shot.replace('.png', '-2.png') });
  console.log('errors', p.errs.slice(0, 4)); await b.close(); })();
