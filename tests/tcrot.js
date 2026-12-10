// node tcrot.js <app.html> <out> : the modeller's chimney turned — by its plan handle, dragged round — and drawn turned on the
// plan, in the 3D and in the four elevations; the angle kept in the model
const L = require('./lib');
(async () => {
  const [file, out] = process.argv.slice(2), b = await L.launch(), p = await L.page(b, file);
  await p.locator('button', { hasText: /Lisboa14|Mazowieckie/ }).first().click(); await p.waitForTimeout(500);
  await p.locator('button:visible', { hasText: /^Popular/ }).first().click(); await p.waitForTimeout(300);
  await p.getByRole('button', { name: /Work through the design/ }).click(); await p.waitForTimeout(1200);
  await L.tab(p, 'modeller'); await p.waitForTimeout(900);
  const set = await p.evaluate(() => eval(`(()=>{const vm=vernRead().V.vm||vmRead().vm; let E=(vm.els||[]).find(e=>e.t==='chimney');
    if(!E){(vm.els=vm.els||[]).push(E={t:'chimney',vol:0,kind:'box',u:0.45,v:0.4,h:1.2});}
    vmChanged(true); return vm.vols.length+' bodies, chimney '+E.kind+' on '+E.vol;})()`));
  console.log('model', set); await p.waitForTimeout(900);
  const st = () => p.evaluate(() => eval(`(()=>{const vm=vernRead().V.vm||vmRead().vm, E=vm.els.find(e=>e.t==='chimney'); return E.ang===undefined?'none':E.ang;})()`));
  const hasH = await p.evaluate(() => document.querySelectorAll('.vmplans [data-chimrot]').length);
  console.log('handles on the plans', hasH, '· angle', await st());
  /* drag the handle a quarter turn round the chimney's middle: from north of it to west of it (anticlockwise) */
  const r = await p.evaluate(() => { const h = document.querySelector('.vmplans [data-chimrot]'); if (!h) return 'no handle';
    const sv = h.ownerSVGElement, c = sv.querySelector('[data-chim]'), rc = c.getBoundingClientRect(), cx = rc.left + rc.width / 2, cy = rc.top + rc.height / 2;
    const rh = h.getBoundingClientRect(), hx = rh.left + rh.width / 2, hy = rh.top + rh.height / 2, R = Math.hypot(hx - cx, hy - cy), a0 = Math.atan2(hy - cy, hx - cx), o = { bubbles:true, pointerId:3, isPrimary:true, button:0 };
    h.dispatchEvent(new PointerEvent('pointerdown', Object.assign({ clientX:hx, clientY:hy }, o)));
    let tip = []; const toastTxt = () => { const t = [...document.querySelectorAll('.toast, #toast, [class*=toast]')].map(e => e.textContent).filter(Boolean); return t[t.length - 1] || ''; };
    for (let k = 1; k <= 12; k++) { const a = a0 - (Math.PI / 2) * k / 12 * (30 / 90) ; sv.dispatchEvent(new PointerEvent('pointermove', Object.assign({ clientX:cx + R * Math.cos(a), clientY:cy + R * Math.sin(a) }, o))); }
    tip.push(toastTxt());
    sv.dispatchEvent(new PointerEvent('pointerup', Object.assign({ clientX:hx, clientY:hy }, o))); return 'toast: ' + tip.join(' | '); });
  console.log('drag 30°:', r, '→ angle', await st());
  await p.waitForTimeout(900);
  console.log('after redraw: handles', await p.evaluate(() => document.querySelectorAll('.vmplans [data-chimrot]').length), '· angle', await st());
  /* the number field in its row */
  const fld = await p.evaluate(() => { const l = [...document.querySelectorAll('label, span, div')].find(e => /^(Rotation|Rotação|Obrót) \(°\)$/.test((e.firstChild && e.firstChild.textContent || '').trim())); return l ? 'field found' : 'no field'; });
  console.log(fld, '· errors in the app', JSON.stringify(p.errs.slice(0, 2)));
  /* the drawings: plan, 3D and the elevations at 0, 30, 45 and 90° */
  const html = await p.evaluate(() => eval(`(()=>{const vm=JSON.parse(JSON.stringify(vernRead().V.vm||vmRead().vm)), E=vm.els.find(e=>e.t==='chimney'); E.kind='esp'; let h='';
    for (const a of [0,30,45,90]) { E.ang=a; h+='<div style="display:flex;gap:4px;align-items:flex-start;border-bottom:1px solid #ccc"><b style="width:40px;font:12px sans-serif">'+a+'°</b>'
      +'<div style="width:380px">'+vmPlanSVG(vm,380,{}).svg+'</div><div style="width:420px;height:320px;overflow:hidden">'+vmIsoSVG(vm,420)+'</div>'
      +['S','E'].map(f=>'<div style="width:300px">'+vmElevSVG(vm,f,300)+'</div>').join('')+'</div>'; }
    return h;})()`));
  await p.evaluate(h => { document.body.innerHTML = '<div style="background:#fff">' + h + '</div>'; }, html);
  await p.setViewportSize({ width:1500, height:900 }); await p.waitForTimeout(300);
  await p.screenshot({ path:__dirname + '/out/' + out + '.png', fullPage:true });
  console.log('errors', p.errs.slice(0, 3)); await b.close();
})();
