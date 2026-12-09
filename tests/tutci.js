// outdoor comfort: ERA5 served from a fixture (no network), the UTCI table for 12 months and four places, the check, the SWOT, no errors
const L = require('./lib'), fs = require('fs');
(async () => { const [file, study, fix, lang, shot] = process.argv.slice(2), b = await L.launch(), p = await L.page(b, file);
  const body = fs.readFileSync(fix, 'utf8');
  await p.route(/archive-api\.open-meteo\.com/, r => r.fulfill({ status:200, contentType:'application/json', body }));
  await p.setInputFiles('#inpStudyFile', study); await p.waitForTimeout(3000);
  if (lang) { await p.evaluate(l => setLanguage(l), lang); await p.waitForTimeout(300); }
  await L.tab(p, 'synthesis'); await p.waitForTimeout(4000);
  const r = await p.evaluate(() => { const pg = document.getElementById('page-synthesis'), D = synData(synRead());
    const rows = [...pg.querySelectorAll('tbody tr')].map(tr => tr.innerText.replace(/\s+/g, ' ').slice(0, 200));
    return { check:synUTCI(25, 25, 1, 50).toFixed(1), n:D.ut && D.ut.length,
      ut:D.ut && D.ut.map(u => [u.m + 1, +u.Ta.toFixed(1), Math.round(u.rh), +u.v.toFixed(1), Math.round(u.mrtSun), Math.round(u.mrtSh)].concat(Object.values(u.P).map(x => +x.toFixed(1)))),
      row:rows.find(x => /UTCI 9/.test(x)), section:/UTCI/.test(pg.innerText), O:pg.querySelector('#synSwotO').value.split('\n').filter(x => /L\.10/.test(x)), T:pg.querySelector('#synSwotT').value.split('\n').filter(x => /L\.10/.test(x)) }; });
  console.log(JSON.stringify(r));
  if (shot) { const s = await p.$$('#page-synthesis .tbl-scroll'); const k = await p.evaluate(() => [...document.querySelectorAll('#page-synthesis .tbl-scroll')].findIndex(t => /mrt/i.test(t.innerText))); if (k >= 0) await s[k].screenshot({ path:shot }); }
  console.log('errors', p.errs.slice(0, 4)); await b.close(); })();
