// The climate dome's sums: EPW parsing, the signs of the macro → meso → micro corrections, the sun drag (night included)
// and the day drag. Offline: no network. Then, with the network, the dome on a study: night at 0 W/m² with every reading,
// and a turned model changing the wind and the sun on the glass.
const L = require('./lib');
(async () => { const [file, study, epw] = process.argv.slice(2), b = await L.launch(), p = await L.page(b, file); let bad = 0;
  const ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) bad++; };
  const r = await p.evaluate(() => {
    /* a synthetic EPW: Lisbon, UTC+0; dry bulb 10 + hour/2, RH 70, DNI 800, DHI 100, rain 1 mm in the first 24 rows at −1 °C */
    const head = ['LOCATION,Test,-,PRT,TMYx,085360,38.72,-9.14,0.0,77.0', 'DESIGN CONDITIONS,0', 'TYPICAL/EXTREME PERIODS,0', 'GROUND TEMPERATURES,0', 'HOLIDAYS/DAYLIGHT SAVINGS,No,0,0,0', 'COMMENTS 1,x', 'COMMENTS 2,x', 'DATA PERIODS,1,1,Data,Sunday,1/1,12/31'];
    const rows = []; let n = 0; for (let m = 1; m <= 12; m++) for (let d = 1; d <= MDAYS[m - 1]; d++) for (let h = 1; h <= 24; h++, n++) {
      const T = n < 24 ? -1 : 10 + h / 2, f = Array(35).fill(0); f[0] = 2019; f[1] = m; f[2] = d; f[3] = h; f[4] = 60; f[5] = 'x'; f[6] = T; f[7] = 5; f[8] = 70; f[9] = 101325; f[13] = h > 7 && h < 18 ? 1000 : 0; f[14] = h > 7 && h < 18 ? 800 : 0; f[15] = h > 7 && h < 18 ? 100 : 0; f[20] = 270; f[21] = 3; f[22] = 5; f[30] = 0; f[33] = n < 24 ? 1 : 0; rows.push(f.join(',')); }
    const E = cdEpwParse(head.concat(rows).join('\n'));
    const at = cdAt(E, 172, 13.5), sp = sunPos(172, 13.5, 38.72, -9.14, -9.14 / 15);
    /* corrections: a calm clear night in compact mid-rise fabric, in a hollow; a crest by day */
    const M = { T:15, RH:80, ws:1, wd:270, G:0, B:0, D:0, P:0, S:0, sd:0, cc:0 }, Z2 = Object.assign({ lp:0.5, H:14 }, CD_LCZ[1]), ZD = Object.assign({ lp:0, H:0 }, CD_LCZ[6]);
    const ctx = (lcz, tpi, alt) => ({ sun:{ alt, azi:180 }, lcz, ter:{ tpi }, zH:6, svf:1, trees:0, water:false, flow:{ sf:1, wd:270 }, env:{ G:0, glass:0 } });
    const nUrban = cdScales(M, ctx(Z2, 0, -20)), nOpen = cdScales(M, ctx(ZD, 0, -20)), nHollow = cdScales(M, ctx(ZD, -30, -20)), dUrban = cdScales(M, ctx(Z2, 0, 40));
    /* a neighbour 20 m tall just south of a point, the sun low in the south: shade, and less sky */
    const nb = [{ pts:[[-10, -12], [10, -12], [10, -6], [-10, -6]], h:20, bb:[-10, -12, 10, -6], cx:0, cy:-9, r:12 }];
    const shade = cdShadedBy(nb, 25, 180, 0, 0, 1), sun = cdShadedBy(nb, 25, 0, 0, 0, 1), svf = cdSvf(nb, 0, 0);
    /* the wake: one 10 × 8 m box, wind blowing north; behind it slower, at its shoulder faster */
    const bx = [{ r:[-5, -4, 5, 4], cx:0, cy:0, h:6, au:4, bw:5 }], gOf = (z, h) => Math.max(0, Math.min(1, 1 - (z / Math.max(0.3, h) - 0.35) / 0.65));
    const { field } = airFlowField(bx, () => false, 0, 1, 1.45, gOf, () => [], (x, y, z, ux, uy, sf) => ({ ux, uy, sf }), 1.5);
    const wake = field(0, 7, 1.5).sf, shoulder = field(6.2, 0, 1.5).sf, free = field(40, -40, 1.5).sf;
    /* the sun's drag: the nearest point of a track gives its hour, night hours too; the day drag wraps the year */
    const pts = []; for (let h = 0; h <= 24.001; h += 0.1) pts.push({ h, x:h * 10, y:Math.sin(h / 24 * 6.28) * 50 });
    const hNight = cdNearestHour(pts, 231, Math.sin(23.1 / 24 * 6.28) * 50), hDay = cdNearestHour(pts, 120, 0);
    return { meta:E.meta, n:E.n, T:at.T, B:at.B, sinAlt:Math.sin(sp.alt * RAD), S0:E.S[0] + E.S[1] + E.S[23] + E.S[24] + E.S[47], P0:E.P[5],
      uhiN:nUrban.meso.T - nUrban.macro.T, uhiD:dUrban.meso.T - dUrban.macro.T, open:nOpen.meso.T - nOpen.macro.T, hollow:nHollow.meso.T - nHollow.macro.T, rhU:nUrban.meso.RH - nUrban.macro.RH,
      shade, sun, svf, wake, shoulder, free, hNight, hDay, d1:cdDragDoy(360, 1000 * 10 / 365, 1000), d2:cdDragDoy(5, -1000 * 10 / 365, 1000), d3:cdDragDoy(172, 0, 1000) };
  });
  ok(r.meta.place === 'Test, PRT' && Math.abs(r.meta.lat - 38.72) < 1e-6 && r.meta.tz === 0 && r.n === 8760, 'EPW: place, latitude, time zone, 8760 hours (' + r.meta.place + ')');
  ok(Math.abs(r.T - 17.25) < 0.8, 'EPW: dry bulb on solar time at 13:30 of 21 Jun ≈ 17.2 °C, read ' + r.T.toFixed(2));
  ok(Math.abs(r.B - 800 * r.sinAlt) < 60, 'EPW: the beam laid on the horizontal, DNI × sin(alt): ' + r.B.toFixed(0) + ' ≈ ' + (800 * r.sinAlt).toFixed(0) + ' W/m²');
  ok(r.S0 > 0 && r.P0 >= 0, 'EPW: water below 2.5 °C falls as snow');
  ok(r.uhiN > 1.5 && r.uhiN > r.uhiD && r.uhiD >= 0, 'heat island warms the compact fabric, most at night: +' + r.uhiN.toFixed(2) + ' K night, +' + r.uhiD.toFixed(2) + ' K day');
  ok(Math.abs(r.open) < 1e-9, 'open land (LCZ D): no heat island');
  ok(r.hollow < -0.5, 'a hollow gathers the cold air of a calm clear night: ' + r.hollow.toFixed(2) + ' K');
  ok(r.rhU < 0, 'the warmer air of the heat island reads drier: ' + r.rhU.toFixed(1) + ' %');
  ok(r.shade === true && r.sun === false, 'a neighbour shades the point with the sun behind it, not with the sun in front');
  ok(r.svf < 1 && r.svf > 0.5, 'the neighbour takes some of the sky: SVF ' + r.svf.toFixed(2));
  ok(r.wake < 0.8 && r.shoulder > 1 && Math.abs(r.free - 1) < 0.05, 'the wake slows the wind (' + r.wake.toFixed(2) + '), the shoulder speeds it (' + r.shoulder.toFixed(2) + '), far off it is free (' + r.free.toFixed(2) + ')');
  ok(Math.abs(r.hNight - 23.1) < 0.05 && Math.abs(r.hDay - 12) < 0.05, 'sun drag: the nearest point gives the hour, night included (' + r.hNight.toFixed(1) + ' h, ' + r.hDay.toFixed(1) + ' h)');
  ok(r.d1 === 5 && r.d2 === 360 && r.d3 === 172, 'day drag: the width is a year and the year wraps (' + r.d1 + ', ' + r.d2 + ', ' + r.d3 + ')');
  /* with the network: the dome on a study */
  if (study) {
    await L.net(p, require("path").join(require("os").tmpdir(), "aa2-netcache")); await p.evaluate(() => setLanguage('pt')); await p.setInputFiles('#inpStudyFile', study); await p.waitForTimeout(2500);
    await p.evaluate(() => { const t = document.querySelector('.subtabs .tab[data-syn="l02"]'); if (t) t.click(); });
    if (epw) { await p.waitForTimeout(800); await p.setInputFiles('.cdome input[type=file]', epw); }   // an EPW instead of the ERA5, when Open-Meteo's allowance is spent
    const t0 = Date.now(); while (Date.now() - t0 < 240000 && !(await p.evaluate(() => { const d = document.querySelector('.cdome'); return !!(d && d.cdState && d.cdState().sc); }))) await p.waitForTimeout(2000);
    const box = await (await p.$('.cdome canvas')).boundingBox();
    const drag = async h => { const q = await p.evaluate(h => { const d = document.querySelector('.cdome'), T = d.cdPanel.data.track, hq = d.cdPanel.data.handle; const best = T.reduce((a, b) => Math.abs(b.h - h) < Math.abs(a.h - h) ? b : a); return { from:hq, to:[best.x, best.y] }; }, h);
      await p.mouse.move(box.x + q.from[0], box.y + q.from[1]); await p.mouse.down(); await p.mouse.move(box.x + q.to[0], box.y + q.to[1], { steps:8 }); await p.mouse.up(); await p.waitForTimeout(500); };
    await p.evaluate(() => { const r = document.querySelectorAll('.cdome input[type=range]'); r[0].value = 172; r[0].dispatchEvent(new Event('input')); r[1].value = 14; r[1].dispatchEvent(new Event('input')); });
    await drag(22.5);
    const up = await p.evaluate(() => document.querySelector('.cdome').cdState().sp.alt);
    ok(up > 0, 'dragging the sun by day never brings the night, even onto the moon’s track (sun at ' + up.toFixed(1) + '°)');
    /* 21 December from a summer evening: the hour kept in the day's light, less light but not the night */
    const dec = await p.evaluate(async () => { const r = document.querySelectorAll('.cdome input[type=range]'); r[0].value = 172; r[0].dispatchEvent(new Event('input')); r[1].value = 18.5; r[1].dispatchEvent(new Event('input'));
      const b = [...document.querySelectorAll('.cdome button')].find(x => /^21 (Dec|dez|gru)$/.test(x.textContent.trim())); b.click(); await new Promise(z => setTimeout(z, 300));
      return { h:+document.querySelectorAll('.cdome input[type=range]')[1].value, alt:document.querySelector('.cdome').cdState().sp.alt }; });
    ok(dec.alt >= 0 && dec.h < 18.5, '21 December from 18:30 in June keeps the sun up: ' + dec.h + ' h, sun at ' + dec.alt.toFixed(1) + '°');
    await p.evaluate(() => { const r = document.querySelectorAll('.cdome input[type=range]'); r[0].value = 172; r[0].dispatchEvent(new Event('input')); r[1].value = 22.5; r[1].dispatchEvent(new Event('input')); });
    await p.waitForTimeout(300); await drag(23.5);
    const n = await p.evaluate(() => { const d = document.querySelector('.cdome'), s = d.cdState(), cards = [...d.querySelectorAll('.cdcards > div')].map(c => c.innerText); return { h:+d.querySelectorAll('input[type=range]')[1].value, alt:s.sp.alt, G:[s.sc.macro.G, s.sc.meso.G, s.sc.micro.G], cards, full:cards.every(c => !/…/.test(c) && /Macro[\s\S]*Meso[\s\S]*Micro/.test(c)) }; });
    ok(n.h > 20 && n.alt < 0, 'by night the moon drags along its track: ' + n.h + ' h, sun at ' + n.alt.toFixed(1) + '°');
    ok(n.G.every(g => g === 0), 'at night the radiation is 0 W/m² at the three scales');
    ok(n.full && n.cards.length === 4, 'at night the four readings still show the three scales');
    /* the sun dragged freely over the sky: between the arcs the day changes, along the arc the hour */
    const setDH = (d, h) => p.evaluate(([d, h]) => { const r = document.querySelectorAll('.cdome input[type=range]'); r[0].value = d; r[0].dispatchEvent(new Event('input')); r[1].value = h; r[1].dispatchEvent(new Event('input')); }, [d, h]).then(() => p.waitForTimeout(300)).then(() => p.evaluate(() => document.querySelector('.cdome').cdPanel.data.handle));
    const dragTo = async (from, to) => { await p.mouse.move(box.x + from[0], box.y + from[1]); await p.mouse.down(); await p.mouse.move(box.x + to[0], box.y + to[1], { steps:12 }); await p.mouse.up(); await p.waitForTimeout(400);
      return p.evaluate(() => { const r = document.querySelectorAll('.cdome input[type=range]'); return { d:+r[0].value, h:+r[1].value }; }); };
    for (const [d0, d1, h1] of [[160, 120, 10], [200, 300, 15], [150, 355, 12], [100, 60, 9.5]]) {
      const to = await setDH(d1, h1), from = await setDH(d0, 12), got = await dragTo(from, to);
      const hq = await p.evaluate(() => document.querySelector('.cdome').cdPanel.data.handle), dpx = Math.hypot(hq[0] - to[0], hq[1] - to[1]);
      ok(dpx < 6, 'dragging the sun from day ' + d0 + ' to where it stands on day ' + d1 + ' at ' + h1 + ' h leaves it under the pointer (' + dpx.toFixed(1) + ' px): day ' + got.d + ' at ' + got.h + ' h'); }
    await setDH(172, 14);
    /* the motion runs on its own once the dome is on the page, even when it was built off the page */
    const moving = await p.evaluate(async () => { const d = document.querySelector('.cdome'), host = d.parentNode, nx = d.nextSibling, w = ms => new Promise(r => setTimeout(r, ms));
      d.remove(); await w(600); host.insertBefore(d, nx); await w(1500); const c = d.querySelector('canvas'), a = c.toDataURL(); await w(700); return a !== c.toDataURL(); });
    ok(moving, 'the wind, fog and rain move as soon as the dome is shown, without a touch');
    const wasV = await p.evaluate(() => /casa vernacular|vernacular house|domu wernakularnym/i.test(document.querySelector('.cdome').innerText));
    const before = await p.evaluate(() => { const r = document.querySelectorAll('.cdome input[type=range]'); r[1].value = 15; r[1].dispatchEvent(new Event('input')); const s = document.querySelector('.cdome').cdState(); return { wd:s.sc.micro.wd, ws:s.sc.micro.ws, glass:s.sc.micro.glass, lines:JSON.stringify(s.fl.lines[0].pts.slice(0, 5)) }; });
    const after = await p.evaluate(() => { const r0 = modelRot(); MASS.rot = (MASS.rot + 90) % 360; if (modelRot() === r0) { try { const V = vernRead().V; V.bodyStudy[0].MASS.rot = (V.bodyStudy[0].MASS.rot + 90) % 360; } catch (e) {} }
      const host = document.querySelector('#page-synthesis'); host.innerHTML = ''; buildSynthesis(host); synShow(); const s = document.querySelector('.cdome').cdState(); return { r0, r1:modelRot(), wd:s.sc.micro.wd, ws:s.sc.micro.ws, glass:s.sc.micro.glass, lines:JSON.stringify(s.fl.lines[0].pts.slice(0, 5)) }; });
    ok(after.r1 !== after.r0 && (after.lines !== before.lines || Math.abs(after.ws - before.ws) > 1e-3) && Math.abs(after.glass - before.glass) > 1e-3, 'turning the model ' + after.r0 + '° → ' + after.r1 + '° changes the streamlines and the sun on the glass (' + before.glass.toFixed(2) + ' → ' + after.glass.toFixed(2) + ' kW)');
    const vw = await p.evaluate(async () => { const d0 = document.querySelector('.cdome'), t0 = d0.querySelector('.panel-title, h3, b') ; const titleW = d0.innerText.split('\n').find(l => /casa trabalhada|worked house|przepracowanym domu/i.test(l)) || '';
      const btn = [...d0.querySelectorAll('button')].find(x => /^(Vernacular|Wernakularny)$/.test(x.textContent.trim())); if (!btn) return { titleW, seg:false };
      btn.click(); await new Promise(r => setTimeout(r, 400)); const d = document.querySelector('.cdome'), s = d.cdState();
      return { titleW, seg:true, titleV:d.innerText.split('\n').find(l => /casa vernacular|vernacular house|domu wernakularnym/i.test(l)) || '', glass:s.sc.micro.glass }; });
    ok(vw.seg && vw.titleW && vw.titleV, 'once worked, the dome stands the worked house and offers the vernacular beside it');
    if (wasV) ok(vw.seg && Math.abs(vw.glass - before.glass) < 0.05, 'the vernacular keeps its own orientation and glass (' + (vw.glass || 0).toFixed(2) + ' kW, as before the turn ' + before.glass.toFixed(2) + ')');
    const v0 = await p.evaluate(() => { vernApply('all'); const host = document.querySelector('#page-synthesis'); host.innerHTML = ''; buildSynthesis(host); synShow(); const d = document.querySelector('.cdome');
      return { title:/casa vernacular|vernacular house|domu wernakularnym/i.test(d.innerText), seg:!![...d.querySelectorAll('button')].find(x => /^(Vernacular|Wernakularny)$/.test(x.textContent.trim())) }; });
    ok(v0.title && !v0.seg, 'a house not yet worked on stands as the vernacular, with nothing to switch to');
  }
  console.log(bad ? bad + ' failed' : 'all ok', '· errors', p.errs.slice(0, 3)); await b.close(); process.exit(bad ? 1 : 0); })();
