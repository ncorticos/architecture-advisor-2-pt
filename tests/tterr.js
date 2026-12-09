// node tterr.js <app.html> [study] : the ground on the plans (contours, fall, corner levels, true north) and in the openings' shade
const L = require('./lib');
(async () => {
  const [file, study] = process.argv.slice(2), b = await L.launch(), p = await L.page(b, file);
  if (study) { await p.setInputFiles('#inpStudyFile', __dirname + '/studies/' + study); await p.waitForTimeout(2500); }
  const shade = async () => { await L.tab(p, 'openings'); await p.waitForTimeout(400);
    return p.evaluate(() => { try { return SCORES.openings(); } catch (e) { return 'ERR ' + e; } }); };
  const sc0 = await shade();
  const setT = t => p.evaluate(t => { const vm = vernRead().V.vm || vmRead().vm; vm.terr = t; GHOST_CACHE.key = null; VM_ROT_T = 0; }, t);
  /* the ground rising behind the main facade's opposite? falling to the north: the south side faces uphill */
  await setT({ s:0.25, dir:0 });
  const sc1 = await shade();
  console.log('shade flat', JSON.stringify(sc0), '\nshade 25 % falling north', JSON.stringify(sc1));
  await setT({ s:0.25, dir:180 });
  console.log('shade 25 % falling south', JSON.stringify(await shade()));
  await L.tab(p, 'modeller'); await p.waitForTimeout(800);
  const plan = await p.evaluate(() => { const sv = document.querySelector('.vmplans svg'); if (!sv) return 'no plan';
    const lines = [...sv.querySelectorAll('line[stroke="#B59C72"]')].length, texts = [...sv.querySelectorAll('text')].map(t => t.textContent).filter(t => /^[+−±]|%|piso|floor|podłoga/.test(t));
    const cap = document.querySelector('.vmplans') && document.querySelector('.vmplans').parentElement.querySelector('.vmcap').textContent;
    const nt = sv.querySelector('path[d*="l7,-18"]').parentElement.getAttribute('transform');
    return { lines, texts, cap, north:nt }; });
  console.log('plan', JSON.stringify(plan));
  const hint = await p.evaluate(() => [...document.querySelectorAll('.hint')].map(h => h.textContent).find(t => /contour|curvas de nível|warstwic/.test(t)) || 'no hint');
  console.log('hint:', hint.slice(0, 90));
  await p.evaluate(() => document.querySelector('.vmplans').scrollIntoView());
  await p.screenshot({ path:__dirname + '/out/tterr.png', fullPage:false });
  await p.evaluate(() => window.scrollBy(0, -120)); await (await p.$('.vmplan1')).screenshot({ path:__dirname + '/out/tterr-plan.png' });
  /* turned to the east: the plan's north arrow turns with it */
  console.log('north at rot 90:', await p.evaluate(() => { MASS.rot = 90; VM_ROT_T = 0; const PL = vmPlanSVG(vernRead().V.vm, 520, { sel:0, fl:0 }); MASS.rot = 180; VM_ROT_T = 0; return (PL.svg.match(/<g transform="rotate\([^"]+\)"/) || ['none'])[0]; }));
  /* the house turned to the east: the ground keeps its compass fall, the plan's north turns */
  const r = await p.evaluate(() => { const g0 = vmGroundAt(vernRead().V.vm, 0, 10); MASS.rot = 90; VM_ROT_T = 0; const g1 = vmGroundAt(vernRead().V.vm, 0, 10); MASS.rot = 180; VM_ROT_T = 0; return [g0, g1]; });
  console.log('ground 10 m along the model +y, facing south then east:', r.map(x => x.toFixed(2)).join(' → '));
  console.log('errors', p.errs.slice(0, 4));
  await b.close();
})();
