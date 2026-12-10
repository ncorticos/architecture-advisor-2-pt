// node tnarrow.js <app.html> <out> : the modeller plan's north arrow at four house rotations — the N at the arrow's tip
const L = require('./lib');
(async () => {
  const [file, out] = process.argv.slice(2), b = await L.launch(), p = await L.page(b, file);
  await p.waitForTimeout(600);
  const html = await p.evaluate(() => { const vm = vmFromType(Object.keys(VERN_TYPES).find(k => { try { return vmFromType(k).vols.length; } catch (e) { return false; } })); let h = '';
    for (const r of [180, 0, 90, 225]) { VM_ROT_T = Date.now() + 1e9; VM_ROT_V = r; const sv = vmPlanSVG(vm, 360, { noLabels:true }).svg;
      h += '<div style="display:inline-block;margin:4px;border:1px solid #ccc"><b style="font:12px sans-serif">facade ' + r + '°</b><br>' + sv + '</div>'; }
    return h; });
  await p.evaluate(h => { document.body.innerHTML = '<div style="background:#fff">' + h + '</div>'; }, html);
  await p.setViewportSize({ width:1500, height:700 }); await p.waitForTimeout(300);
  await p.screenshot({ path:__dirname + '/out/' + out + '.png', fullPage:true }); console.log('errors', p.errs.slice(0, 2)); await b.close();
})();
