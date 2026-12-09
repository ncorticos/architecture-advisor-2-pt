// the Polish strand: the six moves of the vernacular and Warsaw read on the model, the strategies they add to the E, no errors
const L = require('./lib');
(async () => { const [file, study, lang, shot] = process.argv.slice(2), b = await L.launch(), p = await L.page(b, file);
  await p.setInputFiles('#inpStudyFile', study); await p.waitForTimeout(2500);
  if (lang) { await p.evaluate(l => setLanguage(l), lang); await p.waitForTimeout(300); }
  await L.tab(p, 'synthesis'); await p.waitForTimeout(1500);
  const r = await p.evaluate(() => { const pg = document.getElementById('page-synthesis'), D = synData(synRead());
    return { mv:D.plmv, section:/sień/i.test(pg.innerText), E:pg.querySelector('#synSwotE').value.split('\n').filter(x => /L\.0[35] ·/.test(x)) }; });
  console.log(JSON.stringify(r));
  if (shot) { const s = await p.$$('#page-synthesis .tbl-scroll'); const k = await p.evaluate(() => [...document.querySelectorAll('#page-synthesis .tbl-scroll')].findIndex(t => /sień/i.test(t.innerText))); if (k >= 0) await s[k].screenshot({ path:shot }); }
  console.log('errors', p.errs.slice(0, 4)); await b.close(); })();
