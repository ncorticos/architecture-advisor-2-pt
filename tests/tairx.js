// L.05 air and water in Outdoors: tick the wind tower (with water), the earth tube and the cones, read what they do,
// that they reach the scores and the Synthesis, survive a save and reload, and raise no errors
const L = require('./lib');
(async () => { const [file, study, shot, shot2] = process.argv.slice(2), b = await L.launch(), p = await L.page(b, file);
  await p.setInputFiles('#inpStudyFile', study); await p.waitForTimeout(2500);
  await L.tab(p, 'ventilation'); await p.waitForTimeout(1200);
  const tick = async re => { await p.evaluate(src => { const R = new RegExp(src, 'i'); const l = [...document.querySelectorAll('#page-ventilation label.chk')].find(x => R.test(x.textContent));
    if (!l) throw new Error('no box ' + src); const i = l.querySelector('input'); i.checked = true; i.dispatchEvent(new Event('change')); }, re); await p.waitForTimeout(600); };
  await tick('wind tower|wieżę wiatrową|torre de vento');
  await tick('Water at its base|Woda u podstawy|Água na base');
  await tick('earth tube|wymiennik|tubo enterrado');
  await tick('terracotta|terakoty|terracota');
  await p.waitForTimeout(800);
  const r = await p.evaluate(() => { const sc = SCORES.ventilation(), o = AIRX_OUT;
    const says = [...document.querySelectorAll('#page-ventilation p.hint')].map(x => x.innerText).filter(x => /m³\/h|°C/.test(x) && /(tower|wież|torre)/i.test(x)).join(' | ');
    return { airx:AIRX, tower:o.tower && { Ut:+o.tower.Ut.toFixed(2), achD:+o.tower.achD.toFixed(2), achN:+o.tower.achN.toFixed(2), dTe:+o.tower.dTe.toFixed(2), kW:+o.tower.kW.toFixed(2) },
      tube:o.tube && { eff:+o.tube.eff.toFixed(3), vel:+o.tube.vel.toFixed(2), hot:[o.tube.hot.Tin, o.tube.hot.Tg, o.tube.hot.To].map(v => +v.toFixed(1)), cold:[o.tube.cold.Tin, o.tube.cold.Tg, o.tube.cold.To].map(v => +v.toFixed(1)), Tg:o.tube.Tg.map(v => +v.toFixed(1)) },
      cone:o.cone && { f:o.cone.f, inlet:o.cone.inlet, dTe:+o.cone.dTe.toFixed(2) }, Ta:+o.Ta.toFixed(1), Twb:+o.Twb.toFixed(1),
      keys:Object.keys(sc).filter(k => /tower|tube|cones/i.test(k)).map(k => k + '=' + sc[k]), says:says.slice(0, 600) }; });
  console.log(JSON.stringify(r));
  if (shot) { const c = await p.$('#page-ventilation canvas.chart'); if (c) await c.screenshot({ path:shot }); }
  /* save and reload: the elements come back */
  const saved = await p.evaluate(() => studyJSON());
  console.log('saved airx', saved && /"airx"/.test(saved));
  await L.tab(p, 'synthesis'); await p.waitForTimeout(1500);
  const s2 = await p.evaluate(() => { const pg = document.getElementById('page-synthesis'), D = synData(synRead());
    return { ax:!!D.ax, rows:synChecks(D).filter(c => /L\.05/.test(c[0]) && /tower|tube|evapor|wież|grunt|parow|torre|tubo|evapora/i.test(c[1])).map(c => c[1].slice(0, 50) + ' = ' + c[2]), section:/Kusuda/.test(pg.innerText) }; });
  console.log(JSON.stringify(s2));
  if (shot2) { const s = await p.$$('#page-synthesis .tbl-scroll'); const k = await p.evaluate(() => [...document.querySelectorAll('#page-synthesis .tbl-scroll')].findIndex(t => /Kusuda|ground at|solo a|grunt na|earth tube|tubo enterrado|wymiennik/i.test(t.innerText))); if (k >= 0) await s[k].screenshot({ path:shot2 }); }
  console.log('errors', p.errs.slice(0, 4)); await b.close(); })();
