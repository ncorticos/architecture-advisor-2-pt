// Place: the water and woods from OpenStreetMap are kept — in this browser and in the saved study — and not asked for again.
// node twg.js <url> <study> <lang> <osm.json>
const L = require('./lib'), fs = require('fs'), os = require('os'), path = require('path');
(async () => { const [url, study, lang, osm] = process.argv.slice(2), b = await L.launch(), errs = [], out = {};
  const wait = async p => { const t0 = Date.now(); while (Date.now() - t0 < 150000) {
      const r = await p.evaluate(() => { const K = Object.values(PLACE_CACHE)[0]; return K && K.wg ? { dW:K.wg.dW, dG:K.wg.dG, sc:K.wg.sc, at:K.wg.at, nW:(K.wg.water || []).length, nG:(K.wg.green || []).length, failed:!!K.wg.failed } : null; });
      if (r) return r; await p.waitForTimeout(1500); } return null; };
  const status = p => p.evaluate(() => (document.querySelector('#page-environment .placebar .hint') || {}).textContent);
  const open = async (ctx, file, served) => { const p = await ctx.newPage({ viewport:{ width:1400, height:1000 } }), n = { q:0 };
    p.on('pageerror', e => errs.push(String(e)));
    await p.route(/overpass|osm\/tools/, r => { if (/natural/.test(decodeURIComponent(r.request().postData() || ""))) n.q++; return served ? r.fulfill({ status:200, contentType:'application/json', body:fs.readFileSync(osm, 'utf8') }) : r.abort(); });
    await p.goto(url); await p.waitForTimeout(900); await p.setInputFiles('#inpStudyFile', file); await p.waitForTimeout(2500);
    await p.evaluate(l => setLanguage(l), lang); await L.tab(p, 'environment'); return { p, n }; };
  /* 1. first reading: Overpass asked, the answer kept in this browser and in the study */
  const c1 = await b.newContext(), A = await open(c1, study, true);
  out.first = await wait(A.p); out.firstQueries = A.n.q; out.firstStatus = await status(A.p);
  out.kept = await A.p.evaluate(() => { try { return JSON.parse(localStorage.getItem('arca-osm-wg')).length; } catch (e) { return -1; } });
  const js = JSON.parse(await A.p.evaluate(() => studyJSON()));
  out.inStudy = !!(js.site.wg && js.site.wg.o); out.studyKB = Math.round(JSON.stringify(js.site.wg || {}).length / 1024);
  const saved = path.join(os.tmpdir(), 'twg-study-' + process.pid + '.json'); fs.writeFileSync(saved, JSON.stringify(js));
  /* 2. the same browser, reopened: no request */
  const B = await open(c1, study, false); out.reload = await wait(B.p); out.reloadQueries = B.n.q; await c1.close();
  /* 3. another browser, the saved study opened: no request, the same reading */
  const c2 = await b.newContext(), C = await open(c2, saved, false);
  out.fromStudy = await wait(C.p); out.fromStudyQueries = C.n.q; out.fromStudyStatus = await status(C.p); await c2.close();
  /* 4. another browser, the old study (without it): asked again */
  const c3 = await b.newContext(), D = await open(c3, study, true);
  out.old = await wait(D.p); out.oldQueries = D.n.q; await c3.close();
  fs.unlinkSync(saved);
  const same = (x, y) => x && y && x.dW === y.dW && x.dG === y.dG && x.sc === y.sc && x.nW === y.nW && x.nG === y.nG;
  out.ok = !!(out.first && !out.first.failed && out.firstQueries >= 1 && out.kept >= 1 && out.inStudy && same(out.first, out.reload) && out.reloadQueries === 0
    && same(out.first, out.fromStudy) && out.fromStudyQueries === 0 && out.oldQueries >= 1 && !errs.length);
  console.log(JSON.stringify(out, null, 1), 'errors', errs.slice(0, 4)); await b.close(); process.exit(out.ok ? 0 : 1); })();
