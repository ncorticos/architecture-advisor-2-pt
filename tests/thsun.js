// node thsun.js <app.html> <study> : the site's horizon in the facades' sun hours on Site and in the roof's solar yield
const L = require('./lib');
(async () => {
  const [file, study] = process.argv.slice(2), b = await L.launch(), p = await L.page(b, file);
  await p.setInputFiles('#inpStudyFile', __dirname + '/studies/' + study); await p.waitForTimeout(2500);
  const read = () => p.evaluate(() => { const S = STATE.site, F = facadeSun(S.lat, S.lon, siteHorizon()), hm = horizontalMonths(S);
    const ty = tiltedYear(hm.H, S.lat, 35, 180), sd = sfDay(11), noon = sd.hrs[12];
    let roof = null; try { roof = SCORES.roof(); } catch (e) { roof = 'ERR ' + e; }
    let pv = null; try { pv = solTotal('pv'); } catch (e) { pv = 'ERR ' + e; }
    return { sWinterH:Math.round(F.winter[0] + F.winter[4]), facWinter:F.winter.map(v => Math.round(v)), horizWinterH:Math.round(F.hz.winter), pv35S:Math.round(ty.year), decNoonDni:Math.round(noon.dni), pv:pv && pv.toFixed ? +pv.toFixed(0) : pv, roof:JSON.stringify(roof).slice(0, 160) }; });
  await L.tab(p, 'site');
  const a = await read();
  /* a ridge to the south, 25° high from south-east to south-west */
  await p.evaluate(() => { const S = STATE.site; SITE_HOR[S.lat.toFixed(5) + ',' + S.lon.toFixed(5)] = Array.from({ length:72 }, (_, i) => i * 5 >= 120 && i * 5 <= 240 ? 25 : -1); refreshAll(); });
  await p.waitForTimeout(1500);
  const c = await read();
  console.log('flat  ', JSON.stringify(a), '\nridge ', JSON.stringify(c));
  await L.tab(p, 'environment'); await p.waitForTimeout(800);
  console.log('dbg', await p.evaluate(() => [STATE.tab, !!siteHorizon(), [...document.querySelectorAll('h3')].map(h => h.textContent).filter(t => /Direct-sun|sol direto|bezpośredniego/i.test(t)), (document.body.innerText.match(/.{0,40}(behind the hills|atrás dos montes|za wzgórzami).{0,10}/) || ['-'])[0]]));
  console.log('site note:', await p.evaluate(() => { const h = [...document.querySelectorAll('.panel-title .hint')].map(e => e.textContent).find(t => /horizon|horizonte|horyzont/i.test(t)); return h || 'none'; }));
  console.log('errors', p.errs.slice(0, 4));
  await b.close();
})();
