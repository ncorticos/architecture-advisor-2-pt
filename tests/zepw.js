// The climate dome on an EPW the student opens (read in the browser): source line, three scales, a winter morning.
const L = require('./lib');
(async () => { const [file, study, epw, out, lang] = process.argv.slice(2), b = await L.launch(), p = await L.page(b, file); await L.net(p, require("path").join(require("os").tmpdir(), "aa2-netcache"));
  if (lang) await p.evaluate(l => setLanguage(l), lang);
  await p.setInputFiles('#inpStudyFile', study); await p.waitForTimeout(2500);
  await p.evaluate(() => { const t = document.querySelector('.subtabs .tab[data-syn="l02"]'); if (t) t.click(); }); await p.waitForTimeout(800);
  await p.setInputFiles('.cdome input[type=file]', epw); await p.waitForTimeout(2500);
  /* nbOn */ await p.evaluate(() => { const c = [...document.querySelectorAll('.cdome label')].find(l => /Vizinhos|Neighbours|Sąsiedzi/.test(l.textContent)); const i = c && c.querySelector('input'); if (i && !i.checked) i.click(); });
  { const t0 = Date.now(); while (Date.now() - t0 < 120000 && await p.evaluate(() => NB.status === 'loading' || !NB.list || !NB.list.length)) await p.waitForTimeout(2000); await p.evaluate(() => { const r = document.querySelectorAll('.cdome input[type=range]'); r[1].dispatchEvent(new Event('input')); }); await p.waitForTimeout(800); }
  if (process.env.VERN) { await p.evaluate(() => { const b = [...document.querySelectorAll('.cdome button')].find(x => /^(Vernacular|Wernakularny)$/.test(x.textContent.trim())); if (b) b.click(); }); await p.waitForTimeout(1500); }
  for (const [n, d, h] of [['epw-winter', 20, 9.5], ['epw-summer', 196, 15]]) {
    await p.evaluate(([d, h]) => { const r = document.querySelectorAll('.cdome input[type=range]'); r[0].value = d; r[0].dispatchEvent(new Event('input')); r[1].value = h; r[1].dispatchEvent(new Event('input')); }, [d, h]); await p.waitForTimeout(800);
    console.log(n, await p.evaluate(() => document.querySelector('.cdome > div').innerText.replace(/\n/g, ' / ')));
    console.log('   ', JSON.stringify(await p.evaluate(() => [...document.querySelectorAll('.cdome .cdcards > div')].map(d => d.innerText.split('\n').slice(0, 7).join(' | ')))));
    if (out) await (await p.$('.cdome')).screenshot({ path:out + '-' + n + '.png' }); }
  console.log('errors', p.errs.slice(0, 5)); await b.close(); })();
