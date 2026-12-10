// ERA5 kept in the browser: a reload of the Synthesis asks Open-Meteo for nothing
const L = require('./lib');
(async () => { const [file, study] = process.argv.slice(2), b = await L.launch(), p = await L.page(b, file);
  await p.unrouteAll(); let n = 0; p.on('request', r => { if (/archive-api\.open-meteo/.test(r.url())) n++; });
  const run = async () => { await p.goto('file://' + file); await p.waitForTimeout(900); await p.setInputFiles('#inpStudyFile', study); await p.waitForTimeout(2500); await L.tab(p, 'synthesis');
    for (let i = 0; i < 150; i++) { if (await p.evaluate(() => !!document.querySelector('.synhc-roses') && !!document.querySelector('.synpsy svg'))) break; await p.waitForTimeout(1500); } };
  await run(); const n1 = n; await p.waitForTimeout(3000); n = 0; await run();
  console.log(JSON.stringify({ first:n1, afterReload:n, ok:await p.evaluate(() => !!document.querySelector('.synhc-roses') && !!document.querySelector('.synpsy svg')) }), 'errors', p.errs.slice(0, 3)); await b.close(); })();
