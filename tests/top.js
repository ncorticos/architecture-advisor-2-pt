// the setup screen starts on «Major renovation»; Place's slider turns the building and follows the knob. node top.js <url> <study> <lang> <shot>
const L = require('./lib');
(async () => { const [url, study, lang, shot] = process.argv.slice(2), b = await L.launch(), p = await b.newPage({ viewport:{ width:1400, height:1000 } }), errs = [];
  p.on('pageerror', e => errs.push(String(e))); await p.route(/^https?:\/\/(?!127\.0\.0\.1)/, r => r.abort());
  await p.goto(url); await p.waitForTimeout(1200);
  const op = await p.evaluate(() => [...document.querySelectorAll('#segOp button')].filter(x => x.getAttribute('aria-pressed') === 'true').map(x => x.dataset.op).join());
  await p.setInputFiles('#inpStudyFile', study); await p.waitForTimeout(2500);
  await p.evaluate(l => setLanguage(l), lang);
  await L.tab(p, 'environment'); await p.waitForTimeout(800);
  const sl = () => p.evaluate(() => { const r = [...document.querySelectorAll('#page-environment input[type=range]')].find(i => +i.max === 360); return r ? { v:+r.value, label:r.closest('.ctl') ? r.closest('.ctl').textContent.trim().slice(0, 60) : '', rot:MASS.rot } : null; });
  const s0 = await sl();
  await p.evaluate(() => { const r = [...document.querySelectorAll('#page-environment input[type=range]')].find(i => +i.max === 360); r.value = 90; r.dispatchEvent(new Event('input', { bubbles:true })); r.dispatchEvent(new Event('change', { bubbles:true })); });
  await p.waitForTimeout(400); const s1 = await sl();
  const k = await p.evaluate(() => { const pn = PANELS.find(q => q.canvas && q.canvas.closest('#page-environment') && q.data && q.data.knob), r = pn.canvas.getBoundingClientRect();
    return { x:r.left + pn.data.knob[0] * r.width / pn.W, y:r.top + pn.data.knob[1] * r.height / pn.H, cx:r.left + r.width / 2, cy:r.top + r.height / 2 }; });
  await p.mouse.move(k.x, k.y); await p.mouse.down();
  const dx = k.x - k.cx, dy = k.y - k.cy; for (let i = 1; i <= 8; i++) { const a = i / 8 * Math.PI / 2; await p.mouse.move(k.cx + dx * Math.cos(a) - dy * Math.sin(a), k.cy + dx * Math.sin(a) + dy * Math.cos(a)); }
  await p.mouse.up(); await p.waitForTimeout(400); const s2 = await sl();
  const hint = await p.evaluate(() => [...document.querySelectorAll('#page-environment .hint')].map(h => h.textContent).find(t => /ponto|kropk|dot/.test(t)) || '');
  await p.screenshot({ path:shot, clip:{ x:0, y:150, width:320, height:500 } });
  console.log(JSON.stringify({ op, s0, s1, s2, hint }), 'errors', errs.slice(0, 4)); await b.close(); })();
