const L = require('./lib'), fs = require('fs');
(async () => {
  const [file, pre] = process.argv.slice(2), b = await L.launch();
  for (const st of fs.readdirSync(__dirname + '/studies').filter(f => f.startsWith(pre))) {
    const p = await L.page(b, file); await p.setInputFiles('#inpStudyFile', __dirname + '/studies/' + st); await p.waitForTimeout(2500);
    console.log(st, await p.evaluate(() => eval('Object.keys(USAB_CHECK).map(k => k + ":" + usabCheck(k)).join(" ")')), p.errs.length); await p.close(); }
  await b.close();
})();
