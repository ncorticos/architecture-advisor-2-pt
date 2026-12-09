// node tl10n.js <pl.html> <pt.html> <out.json>: English left on the PL pages — visible text the PT app knows as an
// English source string, or that reads as English — over the PL studies, every page and the analysis lenses.
const L = require('./lib'), fs = require('fs');
(async () => {
  const [pl, pt, outF] = process.argv.slice(2), b = await L.launch();
  const q = await L.page(b, pt); const keys = new Set(await q.evaluate(() => eval('Object.keys(PT)'))); await q.close();
  const miss = new Map(), add = (s, where) => { s = s.trim(); if (!s || !/[A-Za-z]{3}/.test(s)) return; const m = miss.get(s) || new Set(); m.add(where); miss.set(s, m); };
  for (const st of fs.readdirSync(__dirname + '/studies').filter(f => f.startsWith('pl-'))) {
    const p = await L.page(b, pl);
    await p.evaluate(() => eval(`window.__miss = []; const t0 = t; t = function (s) { const r = t0(s); if (LANG === 'pl' && typeof s === 'string' && r === s && /[A-Za-z]{3}/.test(s)) window.__miss.push(s); return r; }; setLanguage('pl');`));
    await p.setInputFiles('#inpStudyFile', __dirname + '/studies/' + st); await p.waitForTimeout(2500);
    await p.evaluate(() => eval("setLanguage('pl')")); await p.waitForTimeout(500);
    const tabs = await p.evaluate(() => eval('TABS.map(t => t.key)')).catch(() => []);
    for (const k of tabs.concat(['sunrad', 'outtemp', 'daylight', 'noise'])) {
      try { await L.tab(p, k); } catch (e) { continue; } await p.waitForTimeout(400);
      const r = await p.evaluate(K => { const out = []; const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
        while (w.nextNode()) { const n = w.currentNode, e = n.parentElement; if (!e || e.closest('script,style,#usabPanel') || !e.offsetParent) continue; out.push(n.textContent); }
        document.querySelectorAll('[title],[placeholder],[aria-label]').forEach(e => { if (e.offsetParent) ['title', 'placeholder', 'aria-label'].forEach(a => { if (e.getAttribute(a)) out.push(e.getAttribute(a)); }); });
        const m = window.__miss.splice(0); return { out, m }; }, k);
      
      const EN = /\b(the|and|of|to|is|with|on|in|for|from|by|its|this|that|at|or|are|not|each|your|it|than|what|how|here|there|which)\b/gi, POL = /[ąćęłńóśźżĄĆĘŁŃÓŚŹŻ]/;
      r.out.forEach(s => { const x = s.trim(); if (POL.test(x) || !/[A-Za-z]{3}/.test(x)) return; const n = (x.match(EN) || []).length;
        if (keys.has(x) || n >= 2 || (n >= 1 && x.split(/\s+/).length <= 6)) add(x, k + ' (v)'); });
    }
    console.log(st, 'errors', p.errs.slice(0, 3)); await p.close();
  }
  const res = [...miss.entries()].map(([s, w]) => ({ s, where: [...w].join(' ') })).sort((a, c) => a.s.localeCompare(c.s));
  fs.writeFileSync(outF, JSON.stringify(res, null, 1)); console.log(res.length, 'untranslated'); await b.close();
})();
