// a fresh start: Popular models pressed; Work through the design without touching an archetype
const L = require('./lib');
(async () => { const [file] = process.argv.slice(2), b = await L.launch(), p = await L.page(b, file);
  console.log('pressed', await p.evaluate(() => document.querySelector('#segMethod button[aria-pressed="true"]').dataset.method));
  await p.evaluate(() => document.querySelector('#btnGo').click()); await p.waitForTimeout(2500);
  console.log(await p.evaluate(() => eval('JSON.stringify({ method: STATE.site && STATE.site.method, vern: STATE.vern && STATE.vern.type, tab: STATE.tab, tabs: TABS.length })')));
  for (const k of await p.evaluate(() => eval('TABS.map(t => t.key)'))) await L.tab(p, k);
  console.log('errors', p.errs.slice(0, 4)); await b.close(); })();
