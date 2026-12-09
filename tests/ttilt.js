const L = require('./lib');
(async () => {
  const [file, out] = process.argv.slice(2), b = await L.launch(), p = await L.page(b, file);
  await p.setInputFiles('#inpStudyFile', __dirname + '/studies/pt-lis-olg-L.json'); await p.waitForTimeout(2000);
  await L.tab(p, 'site'); await p.waitForTimeout(1000);
  const cv = await p.evaluateHandle(() => [...document.querySelectorAll('#tab-site canvas, canvas')].find(c => c.getBoundingClientRect().width > 500 && c.offsetParent));
  const bb = await cv.boundingBox();
  const drag = async (dy) => { await p.mouse.move(bb.x + 40, bb.y + 60); await p.mouse.down(); await p.mouse.move(bb.x + 40, bb.y + 60 + dy / 2, { steps:4 }); await p.mouse.move(bb.x + 40, bb.y + 60 + dy, { steps:4 }); await p.mouse.up(); await p.waitForTimeout(400); };
  await drag(110); console.log('el after drag down', await p.evaluate(() => CAMS.site.el));
  await p.screenshot({ path:__dirname + '/out/' + out + '-hi.png', clip:bb });
  await drag(-200); console.log('el after drag up', await p.evaluate(() => CAMS.site.el));
  await p.screenshot({ path:__dirname + '/out/' + out + '-lo.png', clip:bb });
  /* the roof part's pitch to 70 through its slider's limits */
  const r = await p.evaluate(() => { const rz = (ROOF.zones || [])[0]; return rz ? 'zone th ' + rz.th : 'no zones'; });
  await L.tab(p, 'roof'); await p.waitForTimeout(800);
  const mx = await p.evaluate(() => [...document.querySelectorAll('input[type=range]')].map(i => i.max).join(','));
  console.log(r, 'range maxes', mx);
  console.log('errors', p.errs.slice(0, 3)); await b.close();
})();
