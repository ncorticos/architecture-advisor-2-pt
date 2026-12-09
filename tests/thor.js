// node thor.js <app.html> <study> : the site's horizon (as Site reads it) in the openings' shade, saved and brought back with the study
const L = require('./lib'), fs = require('fs');
(async () => {
  const [file, study] = process.argv.slice(2), b = await L.launch();
  let p = await L.page(b, file);
  await p.setInputFiles('#inpStudyFile', __dirname + '/studies/' + study); await p.waitForTimeout(2500);
  const sc = async () => { await L.tab(p, 'site'); await L.tab(p, 'openings'); await p.waitForTimeout(400);
    return p.evaluate(() => { const o = SCORES.openings(); return { idx:o['Index /100'], shade:o['Shading fit /100 by facade'] }; }); };
  const s0 = await sc();
  /* a ridge to the south, 18° high from south-east to south-west, nothing elsewhere */
  await p.evaluate(() => { const S = STATE.site, k = S.lat.toFixed(5) + ',' + S.lon.toFixed(5);
    SITE_HOR[k] = Array.from({ length:72 }, (_, i) => { const a = i * 5; return a >= 120 && a <= 240 ? 18 : -1; }); });
  const s1 = await sc();
  const pill = await p.evaluate(() => [...document.querySelectorAll('.pill')].map(e => e.textContent).find(t => /site|sítio|działki/.test(t)) || 'no pill text');
  console.log('flat horizon', JSON.stringify(s0), '\nridge to the south', JSON.stringify(s1), '\npill:', pill.slice(0, 260));
  const js = await p.evaluate(() => studyJSON()), o = JSON.parse(js);
  console.log('saved with the study:', !!(o.site.hor && o.site.hor.h.length === 72), o.site.hor && o.site.hor.k);
  const tmp = __dirname + '/out/thor-study.json'; fs.writeFileSync(tmp, js);
  await p.close(); p = await L.page(b, file);
  await p.setInputFiles('#inpStudyFile', tmp); await p.waitForTimeout(2500);
  const s2 = await sc();
  console.log('reopened', JSON.stringify(s2), '· same as before saving:', JSON.stringify(s2) === JSON.stringify(s1));
  console.log('errors', p.errs.slice(0, 4));
  await b.close();
})();
