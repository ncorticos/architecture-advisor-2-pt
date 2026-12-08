// node gen.js <pt.html> <pl.html> : saved studies written by the current code
const L = require('./lib'), fs = require('fs');
const CFG = [
  ['pt', 'lis-olg', 'Lisboa14', 'Olgyay', null],
  ['pt', 'lis-olg-L', 'Lisboa14', 'Olgyay', 'L'],
  ['pt', 'faro-pop', 'Faro18', 'Popular', null],
  ['pt', 'porto-pop', 'Porto11', 'Popular', null],
  ['pt', 'setubal-pop-L', 'arch:pt-setubal', 'Popular', null],
  ['pt', 'maia-pop-L', 'arch:pt-maia-b', 'Popular', null],
  ['pl', 'maz-olg-L', 'Mazowieckie', 'Olgyay', 'L'],
  ['pl', 'mal-pop', 'Małopolskie', 'Popular', null],
];
(async () => { const b = await L.launch();
  for (const [app, name, city, method, form] of CFG) {
    const p = await L.page(b, process.argv[app === 'pt' ? 2 : 3]);
    if (city.startsWith('arch:')) { await p.evaluate(k => vernPickModel(k), city.slice(5)); await p.waitForTimeout(800); }
    else { await p.locator('button', { hasText: city }).first().click(); await p.waitForTimeout(500); }
    await p.locator('button:visible', { hasText: new RegExp('^' + method) }).first().click(); await p.waitForTimeout(300);
    await p.getByRole('button', { name: /Work through the design/ }).click(); await p.waitForTimeout(1500);
    if (form) { await L.tab(p, 'site'); await p.locator('#page-site .seg button:visible', { hasText: /^L$/ }).first().click(); await p.waitForTimeout(800); }
    /* two storeys and a window more on every side, so each wall carries glass */
    if (form) { await p.evaluate(() => eval('MASS.fl = 2')); }
    await L.tab(p, 'openings');
    for (const f of ['S', 'E', 'N', 'W']) {
      await p.evaluate(f => eval(`(()=>{const o=OPEN['${f}'];if(!(o.wwr>0||o.bandM>0))o.wwr=0.12;})()`), f);
    }
    await L.tab(p, 'roof'); await L.tab(p, 'openings');
    const js = await p.evaluate(() => studyJSON());
    fs.writeFileSync(__dirname + '/studies/' + app + '-' + name + '.json', js);
    const o = JSON.parse(js);
    console.log(app, name, o.mass.form, o.mass.fl, o.site.method, o.vern && o.vern.type, Object.keys(o.open).map(f => f + (o.open[f].units || []).length).join(' '), p.errs.slice(0, 2));
    await p.close();
  }
  await b.close(); })();
