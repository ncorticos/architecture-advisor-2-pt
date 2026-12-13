// Place: "Where the house sits" at the top, the water and woods row, the windy tops. Live services. node tplace.js <url> <study> <lang> <shot>
const L = require('./lib');
(async () => { const [url, study, lang, shot, osm] = process.argv.slice(2), b = await L.launch(), p = await b.newPage({ viewport:{ width:1400, height:1000 } }), errs = [];
  p.on('pageerror', e => errs.push(String(e)));
  /* a saved OpenStreetMap reply, when given: the public servers refuse a busy address */
  if (osm) await p.route(/overpass|osm\/tools/, r => r.fulfill({ status:200, contentType:'application/json', body:require('fs').readFileSync(osm, 'utf8') }));
  await p.goto(url); await p.waitForTimeout(900); await p.setInputFiles('#inpStudyFile', study); await p.waitForTimeout(2500);
  await p.evaluate(l => setLanguage(l), lang);
  await L.tab(p, 'environment');
  const t0 = Date.now(); let rows = null;
  while (Date.now() - t0 < 150000) {
    rows = await p.evaluate(() => { const box = document.querySelector('#page-environment .placebox'); if (!box) return null;
      const tr = [...box.querySelectorAll('tr')].map(r => r.textContent.replace(/\s+/g, ' ').trim()); return tr.length ? tr : null; });
    if (rows && rows.length > 5 && !/OpenStreetMap…/.test(rows.join())) break;
    await p.waitForTimeout(2000);
  }
  const info = await p.evaluate(() => { const sec = document.querySelector('#page-environment'), box = sec.querySelector('.placebox'), bench = sec.querySelector('.bench.env');
    const K = Object.values(PLACE_CACHE)[0];
    return { aboveBench:!!(box && bench && (box.compareDocumentPosition(bench) & Node.DOCUMENT_POSITION_FOLLOWING)),
      status:(sec.querySelector('.placebar .hint') || {}).textContent, notes:[...sec.querySelectorAll('.placenotes li')].map(l => l.textContent),
      windyCells:K ? K.cells.filter(q => q.z >= 0.9 && q.sd >= 4).length : -1, wg:K && K.wg ? { dW:K.wg.dW, dG:K.wg.dG, nW:(K.wg.water || []).length, nG:(K.wg.green || []).length, sc:K.wg.sc, failed:K.wg.failed } : null, W:K && K.W }; });
  await p.addStyleTag({ content:'header,nav,.topbar,.tabs,.stepbar{position:static!important}' }); await p.evaluate(() => document.querySelectorAll('*').forEach(e => { const c = getComputedStyle(e); if (c.position === 'sticky' || c.position === 'fixed') e.style.position = 'static'; }));
  const bx = await p.$('#page-environment .placefigs'); if (bx) await bx.screenshot({ path:shot });
  console.log(JSON.stringify({ rows, ...info }, null, 1), 'errors', errs.slice(0, 4)); await b.close(); })();
