// node tpush.js <app.html> [study] : push and pull on the modeller (isometric handles, a plan wall, the eave), then every body measured
const L = require('./lib');
(async () => {
  const [file, study] = process.argv.slice(2), b = await L.launch(), p = await L.page(b, file);
  if (study) { await p.setInputFiles('#inpStudyFile', __dirname + '/studies/' + study); await p.waitForTimeout(2500); }
  await L.tab(p, 'modeller'); await p.waitForTimeout(600);
  const info = await p.evaluate(() => eval(`(()=>{const vm=vernRead().V.vm||vmRead().vm;return {n:vm.vols.length,vols:vm.vols.map(v=>[v.kind,v.L,v.D,v.fl,v.x,v.y]),handles:[...document.querySelectorAll('svg.vmiso [data-pp]')].map(e=>e.dataset.pp)}})()`));
  console.log('model', JSON.stringify(info));
  /* a drag on a handle, dispatched in the page: from the handle's centre by (dx, dy) pixels */
  const drag = (sel, dx, dy) => p.evaluate(([sel, dx, dy]) => {
    const h = document.querySelector(sel); if (!h) return 'no handle ' + sel; const r = h.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2;
    const sv = h.ownerSVGElement || h.closest('svg'), o = { bubbles:true, pointerId:1, isPrimary:true, button:0 };
    h.dispatchEvent(new PointerEvent('pointerdown', Object.assign({ clientX:x, clientY:y }, o)));
    for (let k = 1; k <= 6; k++) sv.dispatchEvent(new PointerEvent('pointermove', Object.assign({ clientX:x + dx * k / 6, clientY:y + dy * k / 6 }, o)));
    const lab = sv.querySelector('text') ? sv.querySelector('text').textContent : '';
    sv.dispatchEvent(new PointerEvent('pointerup', Object.assign({ clientX:x + dx, clientY:y + dy }, o)));
    return lab;
  }, [sel, dx, dy]);
  const vols = () => p.evaluate(() => eval('(vernRead().V.vm||vmRead().vm).vols.map(v=>[v.L,v.D,v.fl,+v.x.toFixed(2),+v.y.toFixed(2)])'));
  const before = await vols();
  /* the east wall of body 0 pulled out: the isometric's east runs right and down */
  console.log('E pull label:', await drag('svg.vmiso [data-pp="0:E"]', 60, 35), '→', JSON.stringify((await vols())[0]), 'was', JSON.stringify(before[0]));
  const b1 = await vols();
  console.log('top up label:', await drag('svg.vmiso [data-pp="0:top"]', 0, -90), '→ fl', (await vols())[0][2], 'was', b1[0][2]);
  /* a plan wall: the south wall of body 0 on the ground-floor plan, pushed in */
  const pl = await p.evaluate(() => { const sv = document.querySelector('.vmplans svg'); if (!sv) return 'no plan';
    const v = (vernRead().V.vm || vmRead().vm).vols[0], body = sv.querySelector('[data-vol="0"]'); if (!body) return 'no body';
    const r = body.getBoundingClientRect(), x = r.left + r.width / 2, y = r.bottom - 2, o = { bubbles:true, pointerId:2, isPrimary:true, button:0 };
    const t = document.elementFromPoint(x, y) || body; t.dispatchEvent(new PointerEvent('pointerdown', Object.assign({ clientX:x, clientY:y }, o)));
    for (let k = 1; k <= 5; k++) sv.dispatchEvent(new PointerEvent('pointermove', Object.assign({ clientX:x, clientY:y - 6 * k }, o)));
    sv.dispatchEvent(new PointerEvent('pointerup', Object.assign({ clientX:x, clientY:y - 30 }, o)));
    return 'hit ' + (t.dataset.vol !== undefined ? 'vol' : t.tagName) + ' D ' + v.D + ' y ' + v.y; });
  console.log('plan S wall:', pl, '→', JSON.stringify((await vols())[0]));
  /* every body measured, on Site and on Openings */
  for (const tab of ['site', 'openings']) {
    await L.tab(p, tab); await p.waitForTimeout(500);
    const has = await p.evaluate(() => !![...document.querySelectorAll('.bodybar button')].find(b => /Measure all|Medir todos|Zmierz wszystkie/.test(b.textContent)));
    if (!has) { console.log(tab, 'no measure button (bodies:', info.n, ')'); continue; }
    const w0 = await p.evaluate(() => vernRead().V.work || 0), sc0 = await p.evaluate(t => JSON.stringify(SCORES[t]()), tab);
    await p.evaluate(() => [...document.querySelectorAll('.bodybar button')].find(b => /Measure all|Medir todos|Zmierz wszystkie/.test(b.textContent)).click());
    await p.waitForTimeout(4000);
    const tb = await p.evaluate(() => { const t = document.querySelector('.bodybar table'); return t ? t.innerText : 'no table'; });
    const w1 = await p.evaluate(() => vernRead().V.work || 0), sc1 = await p.evaluate(t => JSON.stringify(SCORES[t]()), tab);
    console.log(tab, '\n' + tb, '\nback on body', w1, 'was', w0, '· same scores as before:', sc0 === sc1);
    /* body 1 measured by hand must agree with its row */
    const hand = await p.evaluate(t => { vmWorkOn(1); const s = SCORES[t](); return JSON.stringify(s); }, tab);
    const row = await p.evaluate(() => JSON.stringify(VM_ALL && VM_ALL.rows[1] && VM_ALL.rows[1].sc));
    console.log('body 1 by hand = its row:', hand === row, hand === row ? '' : hand.slice(0, 200) + ' VS ' + row.slice(0, 200));
    await p.evaluate(w => vmWorkOn(w), w0); await p.waitForTimeout(300);
  }
  await p.screenshot({ path:__dirname + '/out/tpush.png', fullPage:false });
  console.log('errors', p.errs.slice(0, 4));
  await b.close();
})();
