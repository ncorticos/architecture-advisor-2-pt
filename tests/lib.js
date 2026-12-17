const { chromium } = require('playwright');
const E = process.env.PW_CHROME;   // optional: a Chromium to use instead of Playwright's own
exports.launch = () => chromium.launch(E ? { executablePath: E } : {});
exports.page = async (b, file) => {
  const p = await b.newPage({ viewport:{ width:1400, height:1000 } }), errs = [];
  p.on('pageerror', e => errs.push(String(e))); p.on('console', m => { if (m.type() === 'error' && !/ERR_|Failed to load/.test(m.text())) errs.push(m.text()); });
  p.on('dialog', d => d.dismiss());
  await p.route(/^https?:/, r => r.abort()); await p.goto('file://' + file); await p.waitForTimeout(900);
  p.errs = errs; return p;
};
exports.tab = async (p, k) => { await p.evaluate(k => document.querySelector('#tab-' + k).click(), k); await p.waitForTimeout(500); };
/* everything the walls' glass gives: every page built, every score, every opening on every wall */
exports.dump = async p => {
  for (const k of await p.evaluate(() => eval('TABS.map(t=>t.key)'))) await exports.tab(p, k);
  return p.evaluate(() => eval(`(()=>{const sc={};for(const[k,f]of Object.entries(SCORES)){try{sc[k]=f()}catch(e){sc[k]='ERR '+e}}
    const pl=planModel(MASS),walls={};
    pl.segs.forEach((sg,i)=>{const f=sg.step?'C':(sg.face||segFace(sg)),w=segWindow(sg,MASS);
      walls[f+i]={len:+sg.len.toFixed(3),r:unitRects(sg,w,MASS,Infinity).map(q=>[q.k,+q.a.toFixed(3),+q.b.toFixed(3),+q.v0.toFixed(3),+q.v1.toFixed(3),q.door?'d':q.rail?'v':'w'])}});
    return {sc,walls,wwr:['S','N','E','W','C'].map(f=>OPEN[f]&&+(+OPEN[f].wwr||0).toFixed(4))}})()`));
};
/* the network for the tests that need it, answered from a cache on disk once it has been asked (Open-Meteo, Overpass):
   the free allowance is not spent again, and the tests run offline after the first time */
exports.net = async (p, dir) => {
  const fs = require('fs'), path = require('path'), crypto = require('crypto'); fs.mkdirSync(dir, { recursive:true });
  await p.unroute(/^https?:/);
  await p.route(/^https?:/, async r => { const q = r.request(), u = q.url();
    if (!/open-meteo\.com|overpass|re\.jrc/.test(u)) return r.continue();
    const f = path.join(dir, crypto.createHash('sha1').update(q.method() + ' ' + u + ' ' + (q.postData() || '')).digest('hex') + '.json');
    if (fs.existsSync(f)) return r.fulfill({ status:200, contentType:'application/json', body:fs.readFileSync(f) });
    try { const res = await r.fetch(), body = await res.body(); if (res.ok() && !/"error"\s*:\s*true/.test(body.slice(0, 200).toString())) fs.writeFileSync(f, body); return r.fulfill({ response:res, body }); } catch (e) { return r.abort(); } });
};
