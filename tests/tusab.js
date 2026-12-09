// Phase 4: the measure mode — six tasks checked by the application, the SUS, the files and the round's summary.
const L = require('./lib'), fs = require('fs'), path = require('path');
const out = path.join(__dirname, 'out'); fs.mkdirSync(out, { recursive: true });
(async () => {
  const [file, study, tag] = process.argv.slice(2), b = await L.launch();
  const p = await b.newPage({ viewport: { width: 1400, height: 1000 }, acceptDownloads: true }); p.errs = [];
  p.on('pageerror', e => p.errs.push(String(e))); p.on('console', m => { if (m.type() === 'error') p.errs.push(m.text()); });
  await p.goto('file://' + file + '?medir'); await p.waitForTimeout(1500);
  await p.setInputFiles('#inpStudyFile', __dirname + '/studies/' + study); await p.waitForTimeout(2500);
  const click = a => p.evaluate(a => document.querySelector('#usabPanel [data-a="' + a + '"]').click(), a);
  const files = [];
  for (const [code, giveUp] of [['P1', -1], ['P2', 3]]) {
    await p.evaluate(c => { const f = document.querySelector('#usabPanel [data-f="code"]'); f.value = c; f.dispatchEvent(new Event('change', { bubbles: true })); }, code);
    await click('begin');
    /* what a student would do, task by task */
    const doTask = [
      () => { const R = eval('(() => { for (let k = 0; k <= 200; k++) { const pos = k / 200; OPEN.S.units = [{ on:true, frac:0.12, pos, door:false, gel:false, off:0, up:0 }, { on:true, frac:0.12, pos:0.7, door:false, gel:false, off:0, up:0 }]; if (USAB_CHECK.win()) return pos; } return null; })()'); return R; },
      () => eval('(() => { ROOF.sol.pv.on = true; for (let c = 1; c <= 10; c++) for (let r = 1; r <= 4; r++) { ROOF.sol.pv.cols = c; ROOF.sol.pv.rows = r; if (USAB_CHECK.pv()) return c + "x" + r; } return null; })()'),
      () => eval('(() => { ROOF.th = 35; (ROOF.zones || []).forEach(z => z.th = 35); return USAB_CHECK.tilt(); })()'),
      () => eval('(() => { const b = (MASS.rot - 180) * RAD, cb = Math.cos(b), sb = Math.sin(b), w = [-(MASS.L / 2 + 4), 1]; SCENE.veg.push({ x:w[0] * cb - w[1] * sb, y:w[0] * sb + w[1] * cb, height:7, density:0.8 }); return USAB_CHECK.tree(); })()'),
      () => eval('(() => { CMP.held = cmpSnap(); SF.sel.compare = true; SF.sel.modelA = "held"; SF.sel.modelB = "now"; SF.sel.months = SF_SEASON(STATE.site.lat).winter.slice(); SF.sel.monthsB = SF.sel.months.slice(); return true; })()'),
      () => { usabMark('ca'); return true; }
    ];
    for (let k = 0; k < 6; k++) {
      await click('start'); await p.waitForTimeout(300);
      if (k === 4) await L.tab(p, 'sunrad');
      if (k !== giveUp) console.log(code, 'task', k + 1, 'did', await p.evaluate(`(${doTask[k].toString()})()`));
      await p.mouse.click(700, 500); await p.waitForTimeout(1300);
      const st = await p.evaluate(() => (document.querySelector('#usabPanel [data-st]') || {}).textContent);
      console.log(code, 'task', k + 1, '→', st);
      await click(k === giveUp ? 'give' : 'next'); await p.waitForTimeout(200);
    }
    await p.evaluate(() => document.querySelectorAll('#usabPanel [data-sus]').forEach(r => { const i = +r.dataset.sus, v = +r.value; if (v === (i % 2 ? 2 : 4)) { r.checked = true; r.dispatchEvent(new Event('change', { bubbles: true })); } }));
    await click('finish'); await p.waitForTimeout(200);
    console.log(code, 'panel:', (await p.evaluate(() => document.querySelector('#usabPanel').innerText)).replace(/\s+/g, ' ').slice(0, 260));
    const [dl] = await Promise.all([p.waitForEvent('download'), click('json')]);
    const fp = path.join(out, dl.suggestedFilename()); await dl.saveAs(fp); files.push(fp);
    await p.screenshot({ path: path.join(out, 'usab-' + (tag || 'x') + '-' + code + '.png') });
    await click('again'); await p.waitForTimeout(200);
  }
  await click('sum'); await p.waitForTimeout(200);
  await p.setInputFiles('#usabPanel [data-f="files"]', files); await p.waitForTimeout(800);
  console.log('summary:', (await p.evaluate(() => document.querySelector('#usabPanel').innerText)).replace(/\s+/g, ' ').slice(0, 500));
  await p.screenshot({ path: path.join(out, 'usab-' + (tag || 'x') + '-sum.png') });
  console.log('files', files.map(f => path.basename(f)).join(' '));
  console.log('errors', p.errs.slice(0, 6)); await b.close();
})();
