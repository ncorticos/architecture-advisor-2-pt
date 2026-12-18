/* The help assistant's index of every page's controls (HELP_IDX in index.html), so a sentence typed on one page can be
   done on another. Run after changing a page's controls:  node help-index.js ../index.html studies/<study>.json
   It opens each page in each language, reads what AA_HELP.pageIndex() sees there, and writes it between the IDX marks.
   A control found on five pages or more (the model list, the view buttons) is the page's own tool, left out. */
const fs = require('fs'), path = require('path'), L = require('./lib.js');
(async () => {
  const file = path.resolve(process.argv[2] || '../index.html'), study = process.argv[3], b = await L.launch(), p = await L.page(b, file), IDX = {};
  if (process.env.NETCACHE) await L.net(p, process.env.NETCACHE);
  if (study) { await p.setInputFiles('#inpStudyFile', study); await p.waitForTimeout(3000); }
  const langs = await p.evaluate(() => [...document.querySelectorAll('.langsel button')].map(x => x.dataset.lang));
  for (const lang of langs) {
    await p.evaluate(l => setLanguage(l), lang); await p.waitForTimeout(500);
    const keys = await p.evaluate(() => eval('TABS.map(t=>t.key)')), pages = {};
    for (const k of keys) { try { await L.tab(p, k); await p.waitForTimeout(700); const r = await p.evaluate(() => AA_HELP.pageIndex()); if (r.page === k) pages[k] = r.items; IDX[r.lang] = pages; } catch (e) { console.warn(lang, k, String(e).slice(0, 120)); } }
    const n = {}; Object.values(pages).forEach(it => new Set(it.map(x => x[0] + ':' + x[2] + x[1])).forEach(c => { n[c] = (n[c] || 0) + 1; }));
    Object.keys(pages).forEach(k => { pages[k] = pages[k].filter(x => n[x[0] + ":" + x[2] + x[1]] < 5).map(x => { while (x.length > 2 && (x[x.length - 1] == null || x[x.length - 1] === '')) x.pop(); return x; }); if (!pages[k].length) delete pages[k]; });
  }
  await b.close();
  const js = JSON.stringify(IDX), src = fs.readFileSync(file, 'utf8');
  if (js.includes('/*/IDX*/')) throw new Error('index text holds the end mark');
  const out = src.replace(/\/\*IDX\*\/[\s\S]*?\/\*\/IDX\*\//, () => '/*IDX*/' + js + '/*/IDX*/');
  if (out === src && !src.includes('/*IDX*/' + js)) throw new Error('IDX marks not found');
  fs.writeFileSync(file, out);
  Object.entries(IDX).forEach(([l, P]) => console.log(l, Object.keys(P).length + ' pages', Object.values(P).reduce((s, x) => s + x.length, 0) + ' controls'));
  console.log((js.length / 1024).toFixed(1) + ' KB');
})();
