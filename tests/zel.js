// Drag up and down off the sun: the eye rises and falls, on the climate dome and in Place › Environmental.
const L = require('./lib');
(async () => { const [file, study, out] = process.argv.slice(2), b = await L.launch(), p = await L.page(b, file);
  await L.net(p, require('path').join(require('os').tmpdir(), 'aa2-netcache'));
  await p.evaluate(() => setLanguage('en')); await p.setInputFiles('#inpStudyFile', study); await p.waitForTimeout(2500);
  await p.evaluate(() => document.querySelector('.subtabs .tab[data-syn="l02"]').click()); await p.waitForTimeout(1500);
  const bx = await p.evaluate(() => { const c = [...document.querySelectorAll('.cdome canvas')].sort((a, b) => b.width * b.height - a.width * a.height)[0]; c.scrollIntoView(); const q = c.getBoundingClientRect(); return { x:q.left, y:q.top, w:q.width, h:q.height }; });
  await p.evaluate(() => { ENV.el = 30; }); await p.mouse.move(bx.x + bx.w - 40, bx.y + bx.h - 150); await p.mouse.down(); await p.mouse.move(bx.x + bx.w - 20, bx.y + bx.h - 50, { steps:8 }); await p.mouse.up(); await p.waitForTimeout(800);
  const el1 = await p.evaluate(() => ENV.el + ' az ' + ENV.az);
  await p.screenshot({ path:out + '-dome.png' });
  await p.evaluate(() => document.querySelector('#tab-environment').click()); await p.waitForTimeout(2500);
  const b2 = await p.evaluate(() => { const c = document.querySelector('.bench.env canvas'); c.scrollIntoView(); const r = c.getBoundingClientRect(); return { x:r.left, y:r.top }; });
  await p.evaluate(() => { ENV.el = 30; }); await p.mouse.move(b2.x + 15, b2.y + 15); await p.mouse.down(); await p.mouse.move(b2.x + 15, b2.y + 115, { steps:8 }); await p.mouse.up(); await p.waitForTimeout(1500);
  const el2 = await p.evaluate(() => ENV.el); await (await p.$('.bench.env')).screenshot({ path:out + '-place.png' });
  console.log('down lowers the eye from 30° — dome:', el1, '· Place:', el2, 'errs', p.errs.slice(0, 3)); await b.close(); })();
