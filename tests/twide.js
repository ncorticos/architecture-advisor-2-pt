// node twide.js <app.html> <out> : on the modeller's elevations, each window widened by its right handle and narrowed by its
// left one; the other side held, the neighbours and the wall's ends never passed
const L = require('./lib');
(async () => {
  const [file, out] = process.argv.slice(2), b = await L.launch(), p = await L.page(b, file);
  await p.locator('button', { hasText: /Lisboa14|Mazowieckie/ }).first().click(); await p.waitForTimeout(500);
  await p.locator('button:visible', { hasText: /^Popular/ }).first().click(); await p.waitForTimeout(300);
  await p.getByRole('button', { name: /Work through the design/ }).click(); await p.waitForTimeout(1200);
  await L.tab(p, 'modeller'); await p.waitForTimeout(900);
  const res = await p.evaluate(() => {
    const vm = () => vernRead().V.vm || vmRead().vm, out = [];
    const svs = () => [...document.querySelectorAll('svg.vmelev')], si = svs().findIndex(s => s.querySelector('[data-opx]'));
    if (si < 0) return ['no elevation with side handles']; const sv0 = svs()[si];
    const drag = (sel, dx) => { const sv = svs()[si], h = sv.querySelector(sel); if (!h) return false; const r = h.getBoundingClientRect(), x = r.left + 5, y = r.top + 5, o = { bubbles:true, pointerId:4, isPrimary:true, button:0 };
      h.dispatchEvent(new PointerEvent('pointerdown', Object.assign({ clientX:x, clientY:y }, o)));
      for (let k = 1; k <= 6; k++) sv.dispatchEvent(new PointerEvent('pointermove', Object.assign({ clientX:x + dx * k / 6, clientY:y }, o)));
      sv.dispatchEvent(new PointerEvent('pointerup', Object.assign({ clientX:x + dx, clientY:y }, o))); return true; };
    const ids = [...new Set([...sv0.querySelectorAll('[data-opx]')].map(e => e.dataset.opx.replace(/:[lr]$/, '')))];
    const ext = (v, f, q) => { const len = f === 'S' || f === 'N' ? v.L : v.D; return [+(q.pos * len - q.w / 2).toFixed(2), +(q.pos * len + q.w / 2).toFixed(2)]; };
    const okAll = () => { const bad = []; vm().vols.forEach((v, vi) => Object.keys(v.open || {}).forEach(f => { const len = f === 'S' || f === 'N' ? v.L : v.D, ex = (v.open[f] || []).map(q => [q.fl || 0, ...ext(v, f, q)]);
      ex.forEach((e, i) => { if (e[1] < 0.1 - 1e-6 || e[2] > len - 0.1 + 1e-6) bad.push(vi + f + i + ' past the wall end'); ex.forEach((g, j) => { if (j > i && g[0] === e[0] && g[1] < e[2] - 1e-6 && e[1] < g[2] - 1e-6) bad.push(vi + f + i + '/' + j + ' overlap'); }); }); }));
      return bad; };
    ids.slice(0, 4).forEach(id => { const [vi, f, qi] = id.split(':'), v = vm().vols[+vi], q = v.open[f][+qi], e0 = ext(v, f, q);
      drag('[data-opx="' + id + ':r"]', 40); const sv2 = vm().vols[+vi].open[f][+qi], e1 = ext(v, f, sv2);
      drag('[data-opx="' + id + ':l"]', 25); const e2 = ext(v, f, vm().vols[+vi].open[f][+qi]);
      out.push(id + ' ' + JSON.stringify(e0) + ' →right+40px ' + JSON.stringify(e1) + ' →left+25px ' + JSON.stringify(e2)); });
    /* the hard limit: the right side of the first window dragged far, onto its neighbour */
    const id = ids[0]; drag('[data-opx="' + id + ':r"]', 900); const [vi, f, qi] = id.split(':'), v = vm().vols[+vi];
    out.push('far drag ' + JSON.stringify(ext(v, f, v.open[f][+qi])) + ' · checks: ' + (okAll().join('; ') || 'no overlap, none past the walls'));
    return out; });
  res.forEach(r => console.log(r));
  await p.waitForTimeout(600);
  const el = await p.$('svg.vmelev'); if (el) await el.screenshot({ path:__dirname + '/out/' + out + '.png' });
  console.log('errors', p.errs.slice(0, 3)); await b.close();
})();
