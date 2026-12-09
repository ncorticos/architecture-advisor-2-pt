// the Synthesis psychrometric chart: the hours arrive, the zones are numbered, the shares add to 100 %
const L = require('./lib');
(async () => { const [file, study, shot, lang] = process.argv.slice(2), b = await L.launch(), p = await L.page(b, file);
  await p.unrouteAll(); await p.goto('file://' + file); await p.waitForTimeout(900);
  await p.setInputFiles('#inpStudyFile', study); await p.waitForTimeout(2500);
  if (lang) await p.evaluate(l => setLanguage(l), lang);
  await L.tab(p, 'synthesis');
  for (let i = 0; i < 60; i++) { const ok = await p.evaluate(() => { const d = document.querySelector('.synpsy'); return !!d && /%<\/span><\/div>/.test(d.innerHTML) || /ERA5\)?: /.test(d ? d.textContent : ''); }); if (ok) break; await p.waitForTimeout(1500); }
  const r = await p.evaluate(() => { const d = document.querySelector('.synpsy'); if (!d) return null;
    const sh = [...d.querySelectorAll('div[style*="grid-template-columns:20px"]')].map(x => x.textContent.trim());
    return { rects:d.querySelectorAll('svg rect').length, nums:d.querySelectorAll('svg circle[r="8"]').length, shares:sh, sum:sh.reduce((a, x) => a + parseFloat(x.match(/([\d.]+) %$/)[1]), 0).toFixed(1),
      strat:[...document.querySelectorAll('td span[title]')].slice(0, 6).map(x => x.title) }; });
  if (r) r.gv = await p.evaluate(() => { try { const G = synClim(STATE.site); return G.M.map(o => synGivoni(o, G.P).join(',')); } catch (e) { return String(e); } }); console.log(JSON.stringify(r));
  const el = await p.$('.synpsy'); if (el) { await el.scrollIntoViewIfNeeded(); await el.screenshot({ path:shot }); }
  for (const k of ['summer', 'month']) { await p.evaluate(k => { const b = document.querySelector('.synpsy button[data-k="' + k + '"]'); b && b.click(); }, k); await p.waitForTimeout(400); }
  if (el) await (await p.$('.synpsy')).screenshot({ path:shot.replace('.png', '-2.png') });
  console.log('errors', p.errs.slice(0, 4)); await b.close(); })();
