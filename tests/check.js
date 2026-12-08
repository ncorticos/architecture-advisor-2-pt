// node check.js <app.html> <pt|pl> <out.json> : each saved study opened, its numbers dumped
const L = require('./lib'), fs = require('fs');
(async () => { const [file, app, out] = process.argv.slice(2), b = await L.launch(), res = {};
  for (const f of fs.readdirSync(__dirname + '/studies').filter(x => x.startsWith(app + '-'))) {
    const p = await L.page(b, file);
    await p.setInputFiles('#inpStudyFile', __dirname + '/studies/' + f); await p.waitForTimeout(2500);
    res[f] = await L.dump(p); res[f].errs = p.errs;
    await p.close();
  }
  fs.writeFileSync(out, JSON.stringify(res, null, 1)); await b.close();
  console.log(out, Object.keys(res).map(k => k + ':' + Object.keys(res[k].walls).length + 'w' + (res[k].errs.length ? ' ERR ' + res[k].errs[0] : '')).join(' ')); })();
