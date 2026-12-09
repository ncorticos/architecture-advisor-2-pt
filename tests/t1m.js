// the outdoor temperature lens: the air at 1 m round the house, boxed in the scene
const L = require('./lib');
(async () => { const [file, study, shot, mode] = process.argv.slice(2), b = await L.launch(), p = await L.page(b, file);
  await p.setInputFiles('#inpStudyFile', study); await p.waitForTimeout(2500);
  await L.tab(p, 'outtemp'); await p.waitForTimeout(1500);
  if (mode) { await p.evaluate(m => { SF.sel.mode = m; }, mode); await L.tab(p, 'sunrad'); await L.tab(p, 'outtemp'); await p.waitForTimeout(1500); }
  const el = await p.$('#page-outtemp canvas'); await (el || p).screenshot({ path: shot });
  console.log('errors', p.errs.slice(0, 4)); await b.close(); })();
