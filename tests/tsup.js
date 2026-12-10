// L.06–L.07 in the Synthesis: PV, collectors and turbine against the house's use; links to the sister apps
const L = require('./lib');
(async () => { const [file, study, shot, lang] = process.argv.slice(2), b = await L.launch(), p = await L.page(b, file);
  await p.setInputFiles('#inpStudyFile', study); await p.waitForTimeout(2500);
  if (lang) await p.evaluate(l => setLanguage(l), lang);
  await p.evaluate(() => { if (ROOF && ROOF.sol) { if (ROOF.sol.pv) ROOF.sol.pv.on = true; if (ROOF.sol.th) ROOF.sol.th.on = true; } if (TURB) TURB.on = true; });
  await L.tab(p, 'ventilation'); await p.waitForTimeout(800); await L.tab(p, 'synthesis'); await p.waitForTimeout(1500);
  const r = await p.evaluate(() => { const h = [...document.querySelectorAll('h3, .sechead, h2')].find(x => /L\\.06 · L\\.07|Supply on the plot|Produção no lote|Produkcja na działce/.test(x.textContent));
    const rows = [...document.querySelectorAll('tr')].filter(tr => /^L\.07/.test(tr.textContent.trim())).map(tr => tr.innerText.replace(/\s+/g, ' ').slice(0, 160));
    const links = [...document.querySelectorAll('a')].map(a => a.href).filter(u => /advisor/.test(u));
    const sol = ROOF && ROOF.sol ? { pv:!!(ROOF.sol.pv && ROOF.sol.pv.on), th:!!(ROOF.sol.th && ROOF.sol.th.on) } : null;
    let tbl = null; if (h) { let n = h.nextElementSibling; while (n && n.tagName !== 'TABLE' && !n.querySelector('table')) n = n.nextElementSibling; tbl = n ? n.innerText.replace(/\s+/g, ' ').slice(0, 400) : null; }
    return { sec:!!h, sol, rows, tbl, links:[...new Set(links)] }; });
  console.log(JSON.stringify(r, null, 1));
  if (shot) { const h = await p.$('text=/Supply on the plot|Produção no lote|Produkcja na działce/'); if (h) { await h.scrollIntoViewIfNeeded(); await p.screenshot({ path:shot }); } }
  console.log('errors', p.errs.slice(0, 4)); await b.close(); })();
