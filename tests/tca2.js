// Construct round trip: a choice there is saved in the study and comes back; a change in the model reaches its areas
const L = require('./lib'), fs = require('fs'), os = require('os'), path = require('path');
(async () => { const [url, study] = process.argv.slice(2), b = await L.launch(), p = await b.newPage({ viewport:{ width:1400, height:1000 } }), errs = [];
  p.on('pageerror', e => errs.push(String(e))); p.on('dialog', d => d.dismiss());
  await p.route(/^https?:\/\/(?!127\.0\.0\.1)/, r => r.abort());
  const open = async f => { await p.goto(url); await p.waitForTimeout(900); await p.setInputFiles('#inpStudyFile', f); await p.waitForTimeout(2500); };
  const go = async k => { await p.evaluate(k => caGo(k), k); for (let i = 0; i < 40; i++) { if (await p.evaluate(k => { const f = document.querySelector('#caWrap iframe'); return !!(f && CA.ready && f.contentDocument.querySelector('#page-' + k + '.on select')); }, k)) break; await p.waitForTimeout(400); } await p.waitForTimeout(600); };
  const glass = () => p.evaluate(() => { const s = document.querySelector('#caWrap iframe').contentDocument.querySelector('#page-windows.on select'); return { v:s.value, n:s.options.length }; });
  const total = () => p.evaluate(() => document.querySelector('#caWrap iframe').contentWindow.eval('BUDGET_STATE.wext.area'));
  await open(study); await go('windows');
  const g0 = await glass(), t0 = await total();
  await p.evaluate(() => { const s = document.querySelector('#caWrap iframe').contentDocument.querySelector('#page-windows.on select'); s.selectedIndex = Math.min(3, s.options.length - 1); s.dispatchEvent(new Event('change', { bubbles:true })); });
  await p.waitForTimeout(600); const g1 = await glass();
  const json = await p.evaluate(() => studyJSON()), f = path.join(os.tmpdir(), 'tca2-study.json'); fs.writeFileSync(f, json);
  await open(f); await go('windows'); const g2 = await glass();
  /* the model: more glass on the south, then back to Construct */
  await p.evaluate(() => { MASS.L += 2; }); await p.evaluate(() => STUDIO.go('openings', 'draw')); await p.waitForTimeout(800);
  await go('windows'); const t1 = await total(), g3 = await glass();
  console.log(JSON.stringify({ g0, g1, afterReopen:g2, kept:g1.v === g2.v && g0.v !== g1.v, wext0:t0, wextAfterModel:t1, wextFollows:t1 > t0, choiceKeptAfterModel:g3.v === g1.v }), 'errors', errs.slice(0, 4)); await b.close(); })();
