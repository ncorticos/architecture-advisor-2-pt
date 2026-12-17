// Repetition check for the Synthesis sub-tabs: what each tab shows on screen, and what it says twice.
const L = require('./lib');
(async () => { const [file, study, out, lang] = process.argv.slice(2), b = await L.launch(), p = await L.page(b, file);
  if (lang) { await p.evaluate(l => setLanguage(l), lang); await p.waitForTimeout(300); }
  await p.setInputFiles('#inpStudyFile', study); await p.waitForTimeout(2500);
  const tabs = await p.evaluate(() => [...document.querySelectorAll('.subtabs .tab[data-syn]')].map(t => t.dataset.syn));
  const seen = {}; let bad = 0;
  for (const k of tabs) { await p.evaluate(k => document.querySelector('.subtabs .tab[data-syn="' + k + '"]').click(), k); await p.waitForTimeout(400);
    const r = await p.evaluate(() => {
      const vis = [...document.querySelectorAll('#page-synthesis > *')].filter(n => n.offsetParent !== null && !n.classList.contains('pagehead') && !n.classList.contains('subtabs'));
      const fig = vis.find(n => n.classList.contains('synfig'));
      const notes = fig ? [...fig.querySelectorAll('.synfig-w text')].map(t => t.textContent).filter(t => t.length > 3) : [];
      const rows = []; vis.filter(n => n !== fig).forEach(n => n.querySelectorAll('tr').forEach(tr => { if (tr.offsetParent !== null) rows.push(tr.innerText.replace(/\s+/g, ' ').trim()); }));
      const heads = vis.filter(n => n !== fig).map(n => (n.querySelector('h3') || {}).textContent).filter(Boolean);
      return { notes, rows, heads };
    });
    const dup = r.notes.filter(t => /\d/.test(t) && r.rows.some(x => x.includes(t)));
    const again = r.heads.filter(h => seen[h]); r.heads.forEach(h => seen[h] = (seen[h] || []).concat(k));
    if (dup.length || again.length) bad++;
    console.log(k, '| notes', r.notes.length, '| rows', r.rows.length, '| heads', JSON.stringify(r.heads), dup.length ? '| SAME AS TABLE: ' + JSON.stringify(dup) : '', again.length ? '| ALSO IN OTHER TAB: ' + JSON.stringify(again) : '');
    if (out) { const f = await p.$$('#page-synthesis .synfig'); for (const e of f) if (await e.isVisible()) { await e.screenshot({ path: out + '-' + k + '.png' }); break; } } }
  console.log('repeats', bad, 'errors', p.errs.slice(0, 5)); await b.close(); })();
