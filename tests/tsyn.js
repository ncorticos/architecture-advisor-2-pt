// the synthesis page on a saved popular study: rows, board, errors, a screenshot
const L = require('./lib');
(async () => { const [file, study, shot] = process.argv.slice(2), b = await L.launch(), p = await L.page(b, file);
  if (process.env.SYLANG) { await p.evaluate(l => setLanguage(l), process.env.SYLANG); await p.waitForTimeout(300); } await p.setInputFiles('#inpStudyFile', study); await p.waitForTimeout(2500);
  for (const k of await p.evaluate(() => eval('TABS.map(t=>t.key)'))) await L.tab(p, k);
  await L.tab(p, 'synthesis'); await p.waitForTimeout(800);
  const r = await p.evaluate(() => { const pg = document.getElementById('page-synthesis');
    return { rows:[...pg.querySelectorAll('tbody tr')].map(tr => tr.innerText.replace(/\s+/g, ' ').slice(0, 220)), S:pg.querySelector('#synSwotS').value, W:pg.querySelector('#synSwotW').value,
      O:pg.querySelector('#synSwotO').value, T:pg.querySelector('#synSwotT').value, E:pg.querySelector('#synSwotE').value, tab:document.querySelector('#tab-synthesis').textContent }; });
  console.log(JSON.stringify(r, null, 1));
  /* edit, save, reopen: the board survives */
  await p.evaluate(() => { const ta = document.querySelector('#synSwotS'); ta.value = 'MINE'; ta.dispatchEvent(new Event('input')); });
  const saved = await p.evaluate(() => eval('JSON.stringify(STATE.vern.syn)'));
  console.log('saved has MINE:', saved.includes('MINE'));
  if (shot) await (await p.$('#page-synthesis')).screenshot({ path:shot });
  console.log('errors', p.errs.slice(0, 4)); await b.close(); })();
