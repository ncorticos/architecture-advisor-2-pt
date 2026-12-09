// L.05 air and water survive a save and a reload: the saved study, loaded afresh, brings the three elements back
const L = require('./lib'), fs = require('fs'), path = require('path'), os = require('os');
(async () => { const [file, study] = process.argv.slice(2), b = await L.launch();
  let p = await L.page(b, file);
  await p.setInputFiles('#inpStudyFile', study); await p.waitForTimeout(2500);
  const js = await p.evaluate(() => { AIRX.tower = Object.assign(AIRX.tower, { on:true, x:0.5, y:-0.5, h:3.5, a:1.5, water:true }); AIRX.tube = Object.assign(AIRX.tube, { on:true, f:'E', L:45, z:2.5, d:0.25, q:200 }); AIRX.cone = { on:true, f:'W' }; return studyJSON(); });
  const tmp = path.join(os.tmpdir(), 'airx-' + process.pid + '.json'); fs.writeFileSync(tmp, js); await p.close();
  p = await L.page(b, file);
  await p.setInputFiles('#inpStudyFile', tmp); await p.waitForTimeout(2500);
  await L.tab(p, 'ventilation'); await p.waitForTimeout(1200);
  const r = await p.evaluate(() => ({ airx:AIRX, boxes:[...document.querySelectorAll('#page-ventilation label.chk input')].filter(i => i.checked).length, out:(SCORES.ventilation(), !!(AIRX_OUT && AIRX_OUT.tower && AIRX_OUT.tube && AIRX_OUT.cone)) }));
  console.log(JSON.stringify(r)); fs.unlinkSync(tmp);
  console.log('errors', p.errs.slice(0, 4)); await b.close(); })();
