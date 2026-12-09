// the psychrometric chart: ERA5 served from a fixture (no network), the chart drawn, months classified, the mass rule read
const L = require('./lib'), fs = require('fs');
(async () => { const [file, study, fix, lang, shot] = process.argv.slice(2), b = await L.launch(), p = await L.page(b, file);
  const body = fs.readFileSync(fix, 'utf8');
  await p.route(/archive-api\.open-meteo\.com/, r => r.fulfill({ status:200, contentType:'application/json', body }));
  if (lang) { await p.evaluate(l => setLanguage(l), lang); await p.waitForTimeout(300); }
  await p.setInputFiles('#inpStudyFile', study); await p.waitForTimeout(3000);
  await L.tab(p, 'synthesis'); await p.waitForTimeout(4000);
  const r = await p.evaluate(() => { const pg = document.getElementById('page-synthesis');
    const rows = [...pg.querySelectorAll('tbody tr')].map(tr => tr.innerText.replace(/\s+/g, ' ').slice(0, 200));
    return { svg:!!pg.querySelector('.synpsy svg'), lines:pg.querySelectorAll('.synpsy svg line[stroke-linecap]').length,
      mass:rows.find(x => /6 K/.test(x)), clim:rows.filter(x => /max|máx|maks|range|Amplitud|RH|HR/i.test(x)).slice(0, 3),
      gv:eval('JSON.stringify(synData(synRead()).gv)'), O:pg.querySelector('#synSwotO').value, T:pg.querySelector('#synSwotT').value, E:pg.querySelector('#synSwotE').value }; });
  console.log(JSON.stringify(r, null, 1));
  if (shot) await (await p.$('.synpsy')).screenshot({ path:shot });
  console.log('errors', p.errs.slice(0, 4)); await b.close(); })();
