// the REH inertia class on a saved popular study: the elements, It and its class, the L.03 row, no errors
const L = require('./lib');
(async () => { const [file, study, lang, shot] = process.argv.slice(2), b = await L.launch(), p = await L.page(b, file);
  await p.setInputFiles('#inpStudyFile', study); await p.waitForTimeout(2500);
  if (lang) { await p.evaluate(l => setLanguage(l), lang); await p.waitForTimeout(300); }
  await L.tab(p, 'synthesis'); await p.waitForTimeout(1500);
  const r = await p.evaluate(() => { const D = synData(synRead()), I = D.it;
    return { It:I && Math.round(I.It), cls:I && I.cls, Ap:I && +I.Ap.toFixed(1), E:I && I.E.map(e => [e.k, +e.Si.toFixed(1), Math.round(e.m), Math.round(e.Msi), e.r, Math.round(e.v)]),
      row:[...document.querySelectorAll('#page-synthesis tbody tr')].map(tr => tr.innerText.replace(/\s+/g, ' ')).find(x => /^L\.03/.test(x)) || null,
      shown:/15793-K/.test(document.querySelector('#page-synthesis').innerText) }; });
  console.log(JSON.stringify(r));
  if (shot) { const s = await p.$$('#page-synthesis .tbl-scroll'); if (s[3]) await s[3].screenshot({ path:shot }); }
  console.log('errors', p.errs.slice(0, 4)); await b.close(); })();
