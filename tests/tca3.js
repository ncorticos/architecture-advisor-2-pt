// the Synthesis sends the student into Construct, on the windows
const L = require('./lib');
(async () => { const [url, study] = process.argv.slice(2), b = await L.launch(), p = await b.newPage({ viewport:{ width:1400, height:1000 } }), errs = [];
  p.on('pageerror', e => errs.push(String(e))); await p.route(/^https?:\/\/(?!127\.0\.0\.1)/, r => r.abort());
  await p.goto(url); await p.waitForTimeout(900); await p.setInputFiles('#inpStudyFile', study); await p.waitForTimeout(2500);
  await L.tab(p, 'synthesis');
  const n = await p.evaluate(() => document.querySelectorAll('#page-synthesis a[onclick^="caGo"]').length);
  await p.evaluate(() => document.querySelector('.synlinks a').click());
  for (let i = 0; i < 30; i++) { if (await p.evaluate(() => { const f = document.querySelector('#caWrap iframe'); return !!(f && CA.ready && f.contentDocument.querySelector('#page-windows.on')); })) break; await p.waitForTimeout(400); }
  const r = await p.evaluate(() => ({ step:STATE.step, tab:STATE.tab, on:!!document.querySelector('#caWrap iframe').contentDocument.querySelector('#page-windows.on'), wrapShown:!document.querySelector('#caWrap').hidden }));
  console.log(JSON.stringify({ links:n, ...r }), 'errors', errs.slice(0, 3)); await b.close(); })();
