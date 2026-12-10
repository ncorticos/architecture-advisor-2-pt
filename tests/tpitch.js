// node tpitch.js <app.html> : the roof pitch score at the year, summer and winter ideals and between — 100 / 50 / 75 / 0
const L = require('./lib');
(async () => {
  const [file] = process.argv.slice(2), b = await L.launch(), p = await L.page(b, file);
  await p.locator('button', { hasText: /Lisboa14|Mazowieckie/ }).first().click(); await p.waitForTimeout(500);
  await p.locator('button:visible', { hasText: /^Olgyay/ }).first().click(); await p.waitForTimeout(300);
  await p.getByRole('button', { name: /Work through the design/ }).click(); await p.waitForTimeout(1200);
  await L.tab(p, 'roof'); await p.waitForTimeout(800);
  const lat = await p.evaluate(() => eval('Math.round(Math.abs(STATE.site.lat))'));
  const B = lat, Su = Math.max(10, lat - 15), W = Math.min(75, lat + 15);
  for (const [th, want] of [[B, 100], [Su, 50], [W, 50], [Math.round((B + W) / 2), null], [Su - 15, 0]]) {
    if (th < 1) continue;
    const r = await p.evaluate(th => eval(`(()=>{ROOF.th=${th};(ROOF.zones||[]).forEach(z=>{if(z)z.th=${th};}); refreshAll(); const pill=[...document.querySelectorAll('.pill')].find(e=>/Slope facing/.test(e.textContent)); let sc=''; try{sc=JSON.stringify(SCORES.roof());}catch(e){sc='ERR '+e;} return (pill?pill.textContent:'no pill')+' || roof '+sc.slice(0,120);})()`), th);
    console.log(th + '°', want === null ? '(between)' : 'want ' + want, '→', r);
  }
  console.log('errors', p.errs.slice(0, 3)); await b.close();
})();
