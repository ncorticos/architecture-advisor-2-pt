// node tline.js <app.html> <study> <pre> : Place section with the trees and buildings read along its line (live OpenStreetMap);
// then the two switches off, one at a time
const L = require('./lib');
(async () => {
  const [file, study, pre] = process.argv.slice(2), b = await L.launch(), p = await b.newPage({ viewport:{ width:1400, height:1000 } }), errs = [];
  p.on('pageerror', e => errs.push(String(e)));
  /* the reply for the line, kept once read: the public servers refuse a busy address */
  const fs = require('fs'), FX = __dirname + '/line-' + study.replace('.json', '') + '.json';
  await p.route(/overpass|osm\/tools/, async r => { const q = decodeURIComponent((r.request().postData() || '') + r.request().url());
    if (!/tree_row/.test(q)) return r.continue();
    if (fs.existsSync(FX)) return r.fulfill({ status:200, contentType:'application/json', body:fs.readFileSync(FX, 'utf8') });
    try { const res = await r.fetch(); const body = await res.text(); if (res.ok() && /elements/.test(body)) fs.writeFileSync(FX, body); return r.fulfill({ response:res, body }); } catch (e) { return r.abort(); } });
  await p.goto('file://' + file); await p.waitForTimeout(900); await p.setInputFiles('#inpStudyFile', __dirname + '/studies/' + study); await p.waitForTimeout(2500);
  await L.tab(p, 'environment');
  const P = () => p.evaluate(() => { const o = [...document.querySelectorAll('#page-environment .placebox div')].find(d => d._placeP); return o && o._placeP.ln ? JSON.stringify({ loading:!!o._placeP.ln.loading, failed:!!o._placeP.ln.failed, t:(o._placeP.ln.trees || []).length, b:(o._placeP.ln.bld || []).length, cut:(o._placeP.ln.bld || []).filter(x => x.cross).length, tagged:(o._placeP.ln.trees || []).filter(x => x.g || x.sp).length }) : null; });
  let r = null; for (let i = 0; i < 70; i++) { await p.waitForTimeout(2500); r = await P(); if (r && !/"loading":true/.test(r)) break; }
  console.log('line', r); await p.waitForTimeout(800);
  console.log('debug', await p.evaluate(() => { const o = [...document.querySelectorAll('#page-environment .placebox div')].find(d => d._placeP), P = o._placeP;
    const cv = placeSection(P, 900, 280); return JSON.stringify({ along:cv._along, show:PLACE_SHOW, b0:P.ln.bld.slice(0, 3), t0:P.ln.trees.slice(0, 3), fall:P.fall, d:[P.prof[0].d, P.prof[P.prof.length - 1].d] }); }));
  const shot = async n => { const c = await p.$('#page-environment .placecol figure canvas'); if (c) { await c.scrollIntoViewIfNeeded(); await c.screenshot({ path:__dirname + '/out/' + pre + '-' + n + '.png' }); } };
  await shot('on');
  console.log('switches', await p.evaluate(() => [...document.querySelectorAll('#page-environment .placebar label')].map(l => l.textContent + ':' + l.querySelector('input').checked).join(' | ')));
  await p.evaluate(() => { const l = [...document.querySelectorAll('#page-environment .placebar label')]; l[1].querySelector('input').click(); }); await p.waitForTimeout(600); await shot('nobld');
  await p.evaluate(() => { const l = [...document.querySelectorAll('#page-environment .placebar label')]; l[0].querySelector('input').click(); }); await p.waitForTimeout(600); await shot('none');
  await p.evaluate(() => localStorage.removeItem('aa2-place-show'));
  console.log('errors', errs.slice(0, 3)); await b.close();
})();
