// node tsec.js <app.html> <study> <osm|-> <out-prefix> : Place figures — the map's figure level with the column beside it,
// and the section with a made-up lake and wood laid across its line (the house at 0, the line along P.fall)
const L = require('./lib');
(async () => {
  const [file, study, osm, pre] = process.argv.slice(2), b = await L.launch(), p = await b.newPage({ viewport:{ width:1400, height:1000 } }), errs = [];
  p.on('pageerror', e => errs.push(String(e)));
  if (osm && osm !== '-') await p.route(/overpass|osm\/tools/, r => r.fulfill({ status:200, contentType:'application/json', body:require('fs').readFileSync(osm, 'utf8') }));
  await p.goto('file://' + file); await p.waitForTimeout(900); await p.setInputFiles('#inpStudyFile', __dirname + '/studies/' + study); await p.waitForTimeout(2500);
  await L.tab(p, 'environment');
  for (let i = 0; i < 60; i++) { await p.waitForTimeout(2500); if (await p.evaluate(() => !!document.querySelector('#page-environment .placefigs canvas'))) break; }
  await p.waitForTimeout(1500);
  console.log('heights', JSON.stringify(await p.evaluate(() => { const f = document.querySelector('#page-environment .placefigs > figure'), c = document.querySelector('#page-environment .placecol');
    return { map:f && f.offsetHeight, col:c && c.offsetHeight, side:f && f.querySelector('canvas').offsetWidth }; })));
  const ok = await p.evaluate(() => { const out = [...document.querySelectorAll('#page-environment .placebox div')].find(d => d._placeP); if (!out) return 'no P';
    const P = Object.assign({}, out._placeP), sx = Math.sin(P.fall * Math.PI / 180), sy = Math.cos(P.fall * Math.PI / 180);
    const at = d => [sx * d, sy * d], px = [-sy, sx];
    const box = (d0, d1, w) => { const a = at(d0), c = at(d1); return [[a[0] - px[0] * w, a[1] - px[1] * w], [c[0] - px[0] * w, c[1] - px[1] * w], [c[0] + px[0] * w, c[1] + px[1] * w], [a[0] + px[0] * w, a[1] + px[1] * w]]; };
    const low = P.prof.reduce((a, b) => b.h < a.h ? b : a);
    P.wg = { water:[{ pts:box(low.d - 60, low.d + 60, 80), line:false }, { pts:[at(-900).map((v, i) => v - px[i] * 200), at(-900).map((v, i) => v + px[i] * 200)], line:true }],
      green:[{ pts:box(150, 450, 80), line:false, k:'wood', lt:'broadleaved' }, { pts:box(-700, -500, 80), line:false, k:'scrub' }, { pts:box(600, 1000, 80), line:false, k:'wood', lt:'needleleaved' }, { pts:box(-1300, -1000, 80), line:false, k:'wood' }], dW:0, dG:0, sc:100 };
    const cv = placeSection(P, 1100, 280); cv.id = 'tsec'; document.body.prepend(cv); return JSON.stringify(cv._along); });
  console.log('synthetic', ok);
  await (await p.$('#tsec')).screenshot({ path:__dirname + '/out/' + pre + '-sec.png' });
  const bx = await p.$('#page-environment .placefigs'); if (bx) { await bx.scrollIntoViewIfNeeded(); await bx.screenshot({ path:__dirname + '/out/' + pre + '-figs.png' }); }
  console.log('errors', errs.slice(0, 3)); await b.close();
})();
