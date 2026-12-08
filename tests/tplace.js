// node tplace.js <app.html> <study.json> <shot.png> : the Site page's placement reading, online
const { chromium } = require('playwright');
const E = require('fs').readFileSync(__dirname + '/t6.js', 'utf8').match(/executablePath: '([^']+)'/)[1];
(async () => {
  const [file, study, shot] = process.argv.slice(2);
  const b = await chromium.launch({ executablePath: E });
  const p = await b.newPage({ viewport:{ width:1400, height:1000 } }), errs = [];
  p.on('pageerror', e => errs.push(String(e))); p.on('console', m => { if (m.type() === 'error' && !/ERR_|Failed to load/.test(m.text())) errs.push(m.text()); });
  p.on('dialog', d => d.dismiss());
  await p.goto('file://' + file); await p.waitForTimeout(900);
  await p.setInputFiles('#inpStudyFile', study); await p.waitForTimeout(2500);
  /* known places: a Douro hillside, the river at Pinhão, the Serra da Estrela crest, the Tagus plain, a north slope */
  const probes = [['Douro south slope', 41.2025, -7.5440], ['Pinhão riverside', 41.1905, -7.5460], ['Estrela crest', 40.3215, -7.6130],
                  ['Tagus plain', 39.2400, -8.6900], ['Zakopane valley', 49.2950, 19.9500]];
  const res = await p.evaluate(async probes => {
    const out = [];
    for (const [nm, la, lo] of probes) {
      try { const g = await terrariumGrid(la, lo, 1500, 30, null, 13), P = placeAnalyse(g, la, lo, 0);
        out.push([nm, P.ctr.k, +(P.ctr.sl * 100).toFixed(0) + '%', Math.round(P.ctr.az), 'z ' + P.ctr.z.toFixed(2), 'pos ' + P.ctr.pos, 'asp ' + P.ctr.asp,
          'sun ' + P.lit.toFixed(1) + '/' + P.poss.toFixed(1), 'wind ' + P.wind.cls, 'total ' + P.total, P.best ? 'best ' + Math.round(P.best.d) + 'm ' + P.best.q.k : '-'].join(' | '));
      } catch (e) { out.push(nm + ' ERR ' + e); }
    }
    return out;
  }, probes);
  console.log(res.join('\n'));
  await p.evaluate(() => document.querySelector('#tab-site').click());
  await p.waitForFunction(() => /Read again|Ler de novo|Odczytaj ponownie|could not|Não foi|Nie udało/.test(document.body.innerText), null, { timeout:40000 }).catch(() => {});
  await p.waitForTimeout(500);
  const sec = p.locator('.placebox');
  await sec.scrollIntoViewIfNeeded();
  const txt = await sec.innerText();
  console.log(txt.slice(0, 1500));
  await sec.screenshot({ path:shot });
  const miss = await p.evaluate(() => ({ t:[...I18N_MISSING].filter(k => /ground|slope|wind|sun|place|crest|valley|Read|cold|terrain|level|facing|weights|contours/i.test(k)), h:[...PT_HINT_MISSING] }));
  console.log('missing', JSON.stringify(miss), 'errs', errs.slice(0, 3));
  await b.close();
})();
