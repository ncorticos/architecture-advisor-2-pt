// solar fields off the roof and module by module: ground, pergola, body, skip by click, save and reopen
const L = require('./lib'), fs = require('fs');
(async () => { const [file, study, lang] = process.argv.slice(2), b = await L.launch(), p = await L.page(b, file), out = {};
  await p.setInputFiles('#inpStudyFile', '../studies/' + study); await p.waitForTimeout(2500);
  if (lang) { await p.locator('button:visible', { hasText: new RegExp('^' + lang + '$') }).first().click(); await p.waitForTimeout(1200); }
  await L.tab(p, 'roof');
  const st = () => p.evaluate(() => eval(`JSON.stringify(solIds(ROOF).map(k=>{const E=solarEval(MASS,ROOF,STATE.site,STATE.clim,k);const f=E&&E.fld;return [k,solSpec(ROOF,k).mount,f&&f.fits?f.c+'x'+f.r+'-'+(f.nSkip||0):'-',E?E.n:null,E?Math.round(E.out):null,f&&f.fits?(f.pergola?'pergola':f.ground?'ground':f.facade?'facade':'roof'):null,f&&f.fits?Math.round(f.az)+'/'+f.tilt:null]}))`));
  const click = async re => { await p.locator('#page-roof button:visible', { hasText: re }).first().click(); await p.waitForTimeout(500); };
  await click(/Add a PV field|Acrescentar campo FV|Dodaj pole PV/);
  await click(/Add a thermal field|Acrescentar campo térmico|Dodaj pole kolektorów/);
  out.start = await st();
  // the PV field onto the ground, the thermal one onto a pergola, by the inspector's buttons
  const mountBtns = p.locator('#page-roof button:visible', { hasText: /^(the ground|no chão|gruncie)$/ });
  await mountBtns.nth(0).click(); await p.waitForTimeout(500);
  const pergBtns = p.locator('#page-roof button:visible', { hasText: /^(a pergola|numa latada|pergoli)$/ });
  await pergBtns.nth(1).click(); await p.waitForTimeout(500);
  out.mounted = await st();
  out.pill = await p.evaluate(() => [...document.querySelectorAll('#page-roof .pill')].map(x => x.textContent).filter(x => /kWh/.test(x)).join(' || ').slice(0, 500));
  await p.screenshot({ path: '../out/solar2-' + (lang || 'en') + '.png' });
  // module by module on the PV field: switch the mode on, click two modules on the canvas, then one back
  await p.locator('#page-roof button:visible', { hasText: /Remove or restore modules|Remover ou repor módulos|Usuń lub przywróć moduły/ }).first().click(); await p.waitForTimeout(400);
  const pts = await p.evaluate(() => eval(`(()=>{const cv=document.querySelector('#page-roof canvas');const r=cv.getBoundingClientRect();const sn=solarEval(MASS,ROOF,STATE.site,STATE.clim,'pv');
    return sn.fld.mods.slice(0,2).map(m=>{const c=m.q.reduce((a,q)=>[a[0]+q[0]/4,a[1]+q[1]/4,a[2]+q[2]/4],[0,0,0]);return c;})})()`));
  out.skipBefore = await p.evaluate(() => eval("JSON.stringify(solSpec(ROOF,'pv').skip)"));
  out.clicks = await p.evaluate(() => { const cv = [...document.querySelectorAll('#page-roof canvas')].find(c => c.offsetParent); const r = cv.getBoundingClientRect(); let n = 0, tries = 0;
    for (let y = r.top + 30; y < r.bottom - 5 && n < 2; y += 7) for (let x = r.left + 5; x < r.right - 5 && n < 2; x += 7) {
      const b0 = (eval("solSpec(ROOF,'pv').skip") || []).length; tries++;
      cv.dispatchEvent(new PointerEvent('pointerdown', { clientX:x, clientY:y, bubbles:true, pointerId:1 })); cv.dispatchEvent(new PointerEvent('pointerup', { clientX:x, clientY:y, bubbles:true, pointerId:1 }));
      const b1 = (eval("solSpec(ROOF,'pv').skip") || []).length;
      if (b1 > b0) { n++; y += 25; break; } }
    return n + ' in ' + tries; });
  out.skipAfter = await p.evaluate(() => eval("JSON.stringify(solSpec(ROOF,'pv').skip)"));
  out.afterSkip = await st();
  const js = await p.evaluate(() => studyJSON()); fs.writeFileSync('../out/rts2.json', js);
  const p2 = await L.page(b, file); await p2.setInputFiles('#inpStudyFile', '../out/rts2.json'); await p2.waitForTimeout(2500); await L.tab(p2, 'roof');
  out.reopened = await p2.evaluate(() => eval(`JSON.stringify(solIds(ROOF).map(k=>{const E=solarEval(MASS,ROOF,STATE.site,STATE.clim,k);const f=E&&E.fld;return [k,solSpec(ROOF,k).mount,f&&f.fits?f.c+'x'+f.r+'-'+(f.nSkip||0):'-',E?E.n:null]}))`));
  for (const t of ['visualization', 'ventilation', 'outdoors']) { try { await L.tab(p2, t); } catch (e) {} }
  out.errs = [...p.errs, ...p2.errs];
  for (const [k, v] of Object.entries(out)) console.log(k, typeof v === 'string' ? v : JSON.stringify(v));
  await b.close(); })();
