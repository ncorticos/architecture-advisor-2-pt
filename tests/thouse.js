const L = require('./lib');
(async () => {
  const [file, study] = process.argv.slice(2), b = await L.launch(), p = await L.page(b, file);
  await p.setInputFiles('#inpStudyFile', __dirname + '/studies/' + study); await p.waitForTimeout(2000);
  await L.tab(p, 'modeller'); await p.waitForTimeout(1500);
  const r = await p.evaluate(() => { const c = [...document.querySelectorAll('.vmviews2')].find(c => c.title); if (!c) return null; c.scrollIntoView({ block:'center' }); const q = c.getBoundingClientRect(); return [q.x, q.y, q.width, q.height]; });
  if (!r) { console.log('no compare'); await b.close(); return; }
  console.log('rect', r, await p.evaluate(r => { const e = document.elementFromPoint(r[0] + r[2] * 0.3, r[1] + r[3] * 0.6); return e ? e.tagName + '.' + e.className + ' in vmviews2: ' + !!e.closest('.vmviews2') + ' cursor ' + getComputedStyle([...document.querySelectorAll('.vmviews2')].find(c => c.title)).cursor : 'none'; }, r));
  const svg0 = await p.evaluate(() => [...document.querySelectorAll('.vmviews2')].find(c => c.title).querySelector('svg').innerHTML.length);
  await p.mouse.move(r[0] + r[2] * 0.3, r[1] + r[3] * 0.6); await p.mouse.down(); await p.mouse.move(r[0] + r[2] * 0.3 + 40, r[1] + r[3] * 0.6 - 60, { steps:6 }); await p.mouse.up(); await p.waitForTimeout(800);
  console.log('after', await p.evaluate(() => [VM_AZ, VM_EL]), 'svg changed', svg0 !== await p.evaluate(() => [...document.querySelectorAll('.vmviews2')].find(c => c.title).querySelector('svg').innerHTML.length));
  console.log('errors', p.errs.slice(0, 3)); await b.close();
})();
