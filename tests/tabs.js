const { chromium } = require('playwright');
const E = process.env.PW_CHROME;
(async () => { const b = await chromium.launch(E ? { executablePath: E } : {});
  for (const [file, city] of [[process.argv[2], 'Lisboa14'], [process.argv[2], 'Faro18'], [process.argv[2], 'Porto11'], [process.argv[3], 'Mazowieckie'], [process.argv[3], 'Małopolskie']]) for (const method of ['Olgyay', 'Popular']) {
    const p = await b.newPage({ viewport:{ width:1400, height:1000 } }), errs = [];
    p.on('pageerror', e => errs.push(String(e))); p.on('console', m => { if (m.type() === 'error' && !/ERR_|Failed to load/.test(m.text())) errs.push(m.text()); });
    await p.route(/^https?:/, r => r.abort()); await p.goto('file://' + file); await p.waitForTimeout(800);
    await p.locator('button', { hasText: city }).first().click(); await p.waitForTimeout(500);
    await p.locator('button:visible', { hasText: new RegExp('^' + method) }).first().click(); await p.waitForTimeout(300);
    await p.getByRole('button', { name: /Work through the design/ }).click(); await p.waitForTimeout(1200);
    const keys = await p.evaluate(() => eval('TABS.map(t=>t.key)'));
    for (const k of keys) { await p.evaluate(k => document.querySelector('#tab-' + k).click(), k); await p.waitForTimeout(500); }
    const bad = await p.evaluate(() => [...document.querySelectorAll('.warn')].map(e => e.textContent).filter(t => /could not be built/.test(t)));
    console.log(file.includes('-pl') ? 'pl' : 'pt', city, method, keys.length, 'pages', errs.length + bad.length ? [...errs, ...bad].slice(0, 3) : 'ok');
    await p.close();
  }
  await b.close(); })();
