const L = require('./lib');
(async () => {
  const [file, out] = process.argv.slice(2), b = await L.launch(), p = await L.page(b, file);
  await p.setInputFiles('#inpStudyFile', __dirname + '/studies/pt-lis-olg-L.json'); await p.waitForTimeout(2000); await L.tab(p, 'sunrad'); await p.waitForTimeout(800);
  const r = await p.evaluate(() => [...document.querySelectorAll('.step .n')].map(n => { const a = n.getBoundingClientRect(), rg = document.createRange(); rg.selectNodeContents(n); const t = rg.getBoundingClientRect();
    return [(t.left + t.right) / 2 - (a.left + a.right) / 2, (t.top + t.bottom) / 2 - (a.top + a.bottom) / 2].map(x => +x.toFixed(2)); }));
  console.log('text centre offset in circle', JSON.stringify(r));
  await p.evaluate(() => { const d = document.createElement('div'); d.id = 'updBar'; d.innerHTML = '<span>Há uma versão nova da aplicação.</span><button class="btn small">Atualizar</button><button class="x">×</button>'; document.body.appendChild(d); });
  await p.screenshot({ path:__dirname + '/out/' + out + '.png', clip:{ x:0, y:0, width:900, height:110 } });
  console.log('errors', p.errs.slice(0, 3)); await b.close();
})();
