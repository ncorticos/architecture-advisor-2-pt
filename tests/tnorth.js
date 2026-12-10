// node tnorth.js <app.html> <study> : a garden wall set on each side of the house in turn, the ventilation scores read each time. To see the north shelter at work, test a copy whose default wind blows from the SW: sed 's/: { dir:0, spd:3.0 });/: { dir:225, spd:3.0 });/'
// season's wind and against the cold north wind, the better counting
const L = require('./lib');
(async () => {
  const [file, study] = process.argv.slice(2), b = await L.launch(), p = await L.page(b, file);
  await p.setInputFiles('#inpStudyFile', __dirname + '/studies/' + study); await p.waitForTimeout(3000);
  await L.tab(p, 'ventilation'); await p.waitForTimeout(1500);
  if (process.env.WDIR) { console.log('wind set', await p.evaluate(d => { try { KEEPERS.forEach(f => f()); } catch (e) { return 'keepers ' + e; } const k = KEEP.vent; if (!k || !k.WIND_M) return 'no KEEP.vent ' + Object.keys(KEEP).join(','); k.WIND_M.forEach(w => { w.dir = d; }); k.tuneDir = 0; return 'ok'; }, +process.env.WDIR));
    await L.tab(p, 'roof'); await L.tab(p, 'ventilation'); await p.waitForTimeout(1500); }
  const rd = () => p.evaluate(() => { const r = SCORES.ventilation(); const g = k => r[Object.keys(r).find(x => x.startsWith(k))];
    const o = { idx:r['Index /100'] }; Object.keys(r).filter(k => /inter/.test(k)).forEach(k => o[k.slice(0, 28)] = r[k]); return JSON.stringify(o); });
  console.log('none      ', await rd());
  for (const [nm, w] of [['plan +y', { x:0, y:14, along:'x' }], ['plan -y', { x:0, y:-14, along:'x' }], ['plan +x', { x:14, y:0, along:'y' }], ['plan -x', { x:-14, y:0, along:'y' }]]) {
    await p.evaluate(w => { SCENE.walls.length = 0; SCENE.walls.push(Object.assign({ length:24, height:3 }, w)); refreshAll(); }, w); await p.waitForTimeout(400);
    console.log(nm.padEnd(10), await rd());
  }
  const shown = await p.evaluate(() => [...document.querySelectorAll('td,span,div')].map(e => e.childElementCount ? '' : e.textContent).find(t => /cold north wind|vento frio do norte|zimnego wiatru/.test(t)) || 'not shown');
  console.log('index text:', shown.slice(0, 160)); console.log('errors', p.errs.slice(0, 3)); await b.close();
})();
