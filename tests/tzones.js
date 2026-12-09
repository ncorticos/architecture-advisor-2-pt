// thermal zones by hour of use: every room read against its sectors, the rows reach the checks, the W and the E, no errors
const L = require('./lib');
(async () => { const [file, study, lang, shot] = process.argv.slice(2), b = await L.launch(), p = await L.page(b, file);
  await p.setInputFiles('#inpStudyFile', study); await p.waitForTimeout(2500);
  if (lang) { await p.evaluate(l => setLanguage(l), lang); await p.waitForTimeout(300); }
  await L.tab(p, 'synthesis'); await p.waitForTimeout(1500);
  const r = await p.evaluate(() => { const pg = document.getElementById('page-synthesis'), D = synData(synRead());
    const zn = D.zn.rows.map(z => [z.name, z.fl, z.use, z.faces.join(' '), z.ok]);
    const chk = synChecks(D).filter(c => /Moita/.test(c[1])).map(c => [c[2], c[3]]);
    const lines = id => pg.querySelector(id).value.split('\n').filter(x => /L\.04 ·/.test(x)).length;
    return { rot:modelRot(), k:D.zn.k, n:D.zn.n, zn, chk, W:lines('#synSwotW'), E:lines('#synSwotE'), section:/option 07|opção 07|opcja 07/.test(pg.innerText) }; });
  console.log(JSON.stringify(r));
  if (shot) { const s = await p.$$('#page-synthesis .tbl-scroll'); const k = await p.evaluate(() => [...document.querySelectorAll('#page-synthesis .tbl-scroll')].findIndex(t => /Hours of use|Horas de uso|Pora użytkowania/i.test(t.innerText))); if (k >= 0) await s[k].screenshot({ path:shot }); }
  console.log('errors', p.errs.slice(0, 4)); await b.close(); })();
