// Construct: the Construction Advisor inside the app. node tca.js <http url of index.html> <study.json> <shot.png> [lang]
const L = require('./lib');
(async () => { const [url, study, shot, lang] = process.argv.slice(2), b = await L.launch(), p = await b.newPage({ viewport:{ width:1400, height:1000 } }), errs = [];
  p.on('pageerror', e => errs.push(String(e))); p.on('console', m => { if (m.type() === 'error' && !/ERR_|Failed to load|open-meteo|404/.test(m.text())) errs.push(m.text()); });
  p.on('dialog', d => d.dismiss());
  await p.route(/^https?:\/\/(?!127\.0\.0\.1)/, r => r.abort());
  await p.goto(url); await p.waitForTimeout(900);
  await p.setInputFiles('#inpStudyFile', study); await p.waitForTimeout(2500);
  if (lang) await p.evaluate(l => setLanguage(l), lang);
  const steps = await p.evaluate(() => [...document.querySelectorAll('.steps .step')].map(x => x.textContent));
  await p.evaluate(() => document.querySelector('.steps .step[data-step="build"]').click());
  let st = null;
  for (let i = 0; i < 40; i++) { st = await p.evaluate(() => { const f = document.querySelector('#caWrap iframe'); if (!f || !CA.ready) return null; const d = f.contentDocument, pg = d.querySelector('#page-materials.on');
    return { built:!!(pg && pg.dataset.built), txt:pg ? pg.textContent.length : 0, h:f.style.height, site:d.querySelector('#chipLoc') && d.querySelector('#chipLoc').textContent, hb:getComputedStyle(d.querySelector('header .hbar')).display }; }); if (st && st.built && st.txt > 500) break; await p.waitForTimeout(500); }
  const sub = await p.evaluate(() => [...document.querySelectorAll('.subtabs .tab')].filter(x => !x.hidden).map(x => x.textContent));
  await p.evaluate(() => document.querySelector('.subtabs .tab[data-page="ca-windows"]').click()); await p.waitForTimeout(1200);
  const win = await p.evaluate(() => { const d = document.querySelector('#caWrap iframe').contentDocument, pg = d.querySelector('#page-windows.on'); return { on:!!pg, txt:pg ? pg.textContent.slice(0, 120) : '' }; });
  const sv = await p.evaluate(() => { const o = JSON.parse(studyJSON()); return { ca:!!(o.ca && o.ca.state), keys:o.ca ? Object.keys(o.ca.state).length : 0, tab:o.ca && o.ca.tab }; });
  await p.evaluate(() => document.querySelector('.steps .step[data-step="analyse"]').click()); await p.waitForTimeout(600);
  const hid = await p.evaluate(() => document.querySelector('#caWrap').hidden);
  await p.evaluate(() => document.querySelector('.steps .step[data-step="build"]').click()); await p.waitForTimeout(1500);
  await p.screenshot({ path:shot, fullPage:false });
  console.log(JSON.stringify({ steps, sub, st, win, sv, hiddenOnAnalyse:hid }), 'errors', errs.slice(0, 5)); await b.close(); })();
