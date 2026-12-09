// pergola climbers in Openings, Roof and Materials; two openings run into each other
const { chromium } = require('playwright'); const L = require('./lib');
(async () => {
  const [file, study, cover, doy, out] = process.argv.slice(2);
  const b = await chromium.launch({ executablePath:process.env.PW_CHROME }); const p = await b.newPage({ viewport:{ width:1400, height:1000 }, deviceScaleFactor:2 });
  const errs = []; p.on('pageerror', e => errs.push(String(e))); await p.route(/^https?:/, r => r.abort());
  await p.goto('file://' + file); await p.waitForTimeout(900);
  await p.setInputFiles('#inpStudyFile', __dirname + '/studies/' + study); await p.waitForTimeout(2500);
  const info = await p.evaluate(([cover, doy]) => { const cs = roofCanopies(ROOF); cs.forEach(x => { x.c.kind = 'pergola'; x.c.cover = cover; });
    ENV.doy = +doy; const u = OPEN.S.units; let r = 'units ' + u.length; if (u.length > 1) { u[1].floors[0].pos = u[0].floors[0].pos + 0.05; u[1].pos = u[0].pos + 0.05; r += ' moved'; }
    MODEL_ZOOM.view = 1.6; CAMS.view.az = 200; CAMS.view.el = 18; return r + ' canopies ' + cs.length; }, [cover, doy]);
  const shot = async name => { await p.waitForTimeout(1200); const h = await p.evaluateHandle(() => [...document.querySelectorAll('canvas')].filter(c => c.offsetParent).sort((a, b) => b.getBoundingClientRect().width * b.getBoundingClientRect().height - a.getBoundingClientRect().width * a.getBoundingClientRect().height)[0]);
    await h.screenshot({ path:__dirname + '/out/' + out + '-' + name + '.png' }); };
  await L.tab(p, 'openings'); await p.evaluate(() => { try { refreshAll(); } catch (e) {} }); await shot('open');
  console.log(info, await p.evaluate(() => JSON.stringify(OPEN_CLASH) + JSON.stringify(OPEN.S.units).slice(0, 400)));
  await L.tab(p, 'roof'); await p.evaluate(() => { try { refreshAll(); } catch (e) {} }); await shot('roof');
  await L.tab(p, 'visualization'); await p.waitForTimeout(2500); await shot('mat');
  console.log('errors', errs.slice(0, 3)); await b.close();
})();
