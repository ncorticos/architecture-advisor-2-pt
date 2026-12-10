// Place: the placement section sits between the workbench and the facades' sun. node tpos.js <url> <study>
const L = require('./lib');
(async () => { const [url, study] = process.argv.slice(2), b = await L.launch(), p = await b.newPage({ viewport:{ width:1400, height:1000 } }), errs = [];
  p.on('pageerror', e => errs.push(String(e))); await p.route(/^https?:\/\/(?!127\.0\.0\.1)/, r => r.abort());
  await p.goto(url); await p.waitForTimeout(900); await p.setInputFiles('#inpStudyFile', study); await p.waitForTimeout(2500);
  await L.tab(p, 'environment'); await p.waitForTimeout(800);
  const r = await p.evaluate(() => { const sec = document.querySelector('#page-environment'), box = sec.querySelector('.placebox'), bench = sec.querySelector('.bench.env'), lower = sec.querySelector('.grid.g2');
    const F = Node.DOCUMENT_POSITION_FOLLOWING; return { afterBench:!!(bench.compareDocumentPosition(box) & F), beforeLower:!!(box.compareDocumentPosition(lower) & F),
      yBench:Math.round(bench.getBoundingClientRect().bottom), yBox:Math.round(box.getBoundingClientRect().top), yLower:Math.round(lower.getBoundingClientRect().top) }; });
  console.log(JSON.stringify(r), 'errors', errs.slice(0, 3)); await b.close(); })();
