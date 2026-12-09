// daylight room by room on a saved popular study: the table, the profile falling with distance, no errors
const L = require('./lib');
(async () => { const [file, study, lang, shot] = process.argv.slice(2), b = await L.launch(), p = await L.page(b, file);
  await p.setInputFiles('#inpStudyFile', study); await p.waitForTimeout(2500);
  if (lang) { await p.evaluate(l => setLanguage(l), lang); await p.waitForTimeout(300); }
  await L.tab(p, 'synthesis'); await p.waitForTimeout(1500);
  const r = await p.evaluate(() => { const D = synData(synRead());
    return { rooms:D.rooms.map(r => [r.name, r.fl, r.main, +r.glass.toFixed(2), +r.avg.toFixed(2), r.aim, r.lim && +r.lim.toFixed(1), r.prof.map(x => x == null ? null : Math.round(x * 100))]),
      falls:D.rooms.filter(r => r.single).every(r => { const v = r.prof.filter(x => x != null); return v.every((x, i) => i === 0 || x <= v[i - 1] + 1e-9); }),
      check:[...document.querySelectorAll('#page-synthesis tbody tr')].map(tr => tr.innerText.replace(/\s+/g, ' ')).find(x => /BS 8206-2\)/.test(x) && /\//.test(x)) }; });
  console.log(JSON.stringify(r));
  if (shot) { const s = await p.$$('#page-synthesis .tbl-scroll'); if (s[1]) await s[1].screenshot({ path:shot }); }
  console.log('errors', p.errs.slice(0, 4)); await b.close(); })();
