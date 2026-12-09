// reverberation room by room on a saved popular study: the table, the check row, no errors
const L = require('./lib');
(async () => { const [file, study, lang, shot] = process.argv.slice(2), b = await L.launch(), p = await L.page(b, file);
  await p.setInputFiles('#inpStudyFile', study); await p.waitForTimeout(2500);
  if (lang) { await p.evaluate(l => setLanguage(l), lang); await p.waitForTimeout(300); }
  await L.tab(p, 'synthesis'); await p.waitForTimeout(1500);
  const r = await p.evaluate(() => { const D = synData(synRead());
    return { rooms:D.rooms.map(r => [r.name, r.fl, +r.vol.toFixed(1), +r.sab.toFixed(2), +r.T0.toFixed(2), +r.Tf.toFixed(2)]),
      falls:D.rooms.filter(r => r.single).every(r => { const v = r.prof.filter(x => x != null); return v.every((x, i) => i === 0 || x <= v[i - 1] + 1e-9); }),
      check:[...document.querySelectorAll('#page-synthesis tbody tr')].map(tr => tr.innerText.replace(/\s+/g, ' ')).find(x => /Sabine\)/.test(x) && /\//.test(x)) }; });
  console.log(JSON.stringify(r));
  if (shot) { const s = await p.$$('#page-synthesis .tbl-scroll'); if (s[2]) await s[2].screenshot({ path:shot }); }
  console.log('errors', p.errs.slice(0, 4)); await b.close(); })();
