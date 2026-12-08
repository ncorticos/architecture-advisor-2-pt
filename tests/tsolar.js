// solar fields as objects: add, fill, remove, totals, save and reopen
const L = require('./lib'), fs = require('fs');
(async () => { const [file, study, lang] = process.argv.slice(2), b = await L.launch(), p = await L.page(b, file), out = {};
  await p.setInputFiles('#inpStudyFile', '../studies/' + study); await p.waitForTimeout(2500);
  if (lang) { await p.locator('button:visible', { hasText: new RegExp('^' + lang + '$') }).first().click(); await p.waitForTimeout(1200); }
  await L.tab(p, 'roof');
  const st = () => p.evaluate(() => eval(`JSON.stringify(solIds(ROOF).map(k=>{const E=solarEval(MASS,ROOF,STATE.site,STATE.clim,k);return [k,solTechOf(ROOF,k),E&&E.fld&&E.fld.fits?E.fld.c+'x'+E.fld.r:'-',E?Math.round(E.out):null]}))`));
  out.start = await st();
  out.pvBefore = await p.evaluate(() => eval('JSON.stringify(pvAnnualKwh())'));
  const add = async re => { await p.locator('#page-roof button:visible', { hasText: re }).first().click(); await p.waitForTimeout(500); };
  await add(/Add a PV field|Acrescentar campo FV|Dodaj pole PV/);
  await add(/Add a PV field|Acrescentar campo FV|Dodaj pole PV/);
  await add(/Add a thermal field|Acrescentar campo térmico|Dodaj pole kolektorów/);
  out.added = await st();
  out.overlap = await p.evaluate(() => document.querySelector('#page-roof').innerText.match(/overlap|sobrep|nakład/i) ? 'overlap text shown' : 'none');
  await p.locator('#page-roof button:visible', { hasText: /^(Fill|Preencher|Wypełnij)$/ }).first().click(); await p.waitForTimeout(600);
  out.filled = await st();
  out.pvAll = await p.evaluate(() => eval('JSON.stringify(pvAnnualKwh())'));
  out.score = await p.evaluate(() => eval("JSON.stringify(Object.fromEntries(Object.entries(SCORES.roof()).filter(([k])=>/field|all/i.test(k))))"));
  out.pill = await p.evaluate(() => { const e = [...document.querySelectorAll('#page-roof .pill')].map(x => x.textContent).filter(x => /kWh/.test(x)); return e.join(' || ').slice(0, 600); });
  await p.screenshot({ path: '../out/solar-' + (lang || 'en') + '.png', fullPage: false });
  const js = await p.evaluate(() => studyJSON()); fs.writeFileSync('../out/rts.json', js);
  out.savedMore = JSON.parse(js).roof ? JSON.stringify((JSON.parse(js).roof.sol || {}).more) : 'no roof key';
  const p2 = await L.page(b, file); await p2.setInputFiles('#inpStudyFile', '../out/rts.json'); await p2.waitForTimeout(2500); await L.tab(p2, 'roof');
  out.reopened = await p2.evaluate(() => eval(`JSON.stringify(solIds(ROOF).map(k=>{const E=solarEval(MASS,ROOF,STATE.site,STATE.clim,k);return [k,E&&E.fld&&E.fld.fits?E.fld.c+'x'+E.fld.r:'-',E?Math.round(E.out):null]}))`));
  await p.locator('#page-roof button:visible', { hasText: /Remove this field|Remover este campo|Usuń to pole/ }).first().click(); await p.waitForTimeout(500);
  out.removed = await st();
  for (const t of ['ventilation', 'export']) { try { await L.tab(p, t); } catch (e) {} }
  out.errs = [...p.errs, ...p2.errs];
  for (const [k, v] of Object.entries(out)) console.log(k, typeof v === 'string' ? v : JSON.stringify(v));
  await b.close(); })();
