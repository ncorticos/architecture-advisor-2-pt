// Place › Environmental with the dome's wind and humidity: data from an EPW opened on the dome, a screenshot at a given day and hour.
const L = require('./lib');
(async () => { const [file, study, epw, out, lang, doy, h] = process.argv.slice(2), b = await L.launch(), p = await L.page(b, file);
  await L.net(p, require('path').join(require('os').tmpdir(), 'aa2-netcache')); if (lang) await p.evaluate(l => setLanguage(l), lang);
  await p.setInputFiles('#inpStudyFile', study); await p.waitForTimeout(2500);
  await p.evaluate(() => document.querySelector('.subtabs .tab[data-syn="l02"]').click()); await p.waitForTimeout(800); await p.setInputFiles('.cdome input[type=file]', epw); await p.waitForTimeout(2000);
  await p.evaluate(() => { const t = document.querySelector('#tab-environment') || [...document.querySelectorAll('[id^=tab-]')].find(x => /environment/.test(x.id)); t.click(); }); await p.waitForTimeout(1500);
  await p.evaluate(([d, h]) => { const r = [...document.querySelectorAll('input[type=range]')].filter(x => x.offsetParent); r[0].value = d; r[0].dispatchEvent(new Event('input')); r[1].value = h; r[1].dispatchEvent(new Event('input')); }, [+doy || 20, +h || 9.5]);
  if (process.env.MAP) await p.evaluate(m => { const b = [...document.querySelectorAll('.seg button')].filter(x => x.offsetParent).find(x => x.textContent.trim() === m); if (b) b.click(); }, process.env.MAP);
  await p.waitForTimeout(4000);
  await p.waitForTimeout(process.env.MAP ? 20000 : 0);
  const pw = await p.evaluate(() => { const c = [...document.querySelectorAll('canvas')].find(x => x.offsetParent && x.width > 800); return null; });
  const cv = await p.evaluate(async () => { const c = [...document.querySelectorAll('.panel canvas')].filter(x => x.offsetParent).sort((a, b) => b.width - a.width)[0]; const a = c.toDataURL(); return true; });
  const el = await p.$('.bench.env'); if (out) await (el || p).screenshot({ path:out + '.png' });
  console.log('errors', p.errs.slice(0, 5)); await b.close(); })();
