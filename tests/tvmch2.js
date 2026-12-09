// modeller chimneys round the compass: archetypes that carry one, drawn by vmIsoSVG at twelve azimuths, one montage
const L = require('./lib');
(async () => {
  const [file, out, el] = process.argv.slice(2), b = await L.launch(), p = await L.page(b, file);
  await p.waitForTimeout(800);
  const html = await p.evaluate(el => {
    const ks = Object.keys(VERN_TYPES).filter(k => { try { const v = vmFromType(k); return v && (v.els || []).some(e => e.t === 'chimney'); } catch (e) { return false; } }).filter(k => ['md-curral', 'az-empenafachada', 'md-salao'].includes(k));
    let h = '';
    ks.forEach(k => { const vm = vmFromType(k); h += '<div style="display:flex;align-items:center"><b style="width:90px;font:11px sans-serif">' + k + '</b>';
      for (const az of [0, 120, 210, 300]) { VM_AZ = az; VM_EL = +el; vmSetView(); h += '<div style="width:440px;height:330px;overflow:hidden">' + vmIsoSVG(vm, 440) + '</div>'; }
      h += '</div>'; });
    VM_AZ = 0; VM_EL = 35.26; vmSetView();
    document.body.innerHTML = '<div style="background:#fff;padding:4px">' + h + '</div>'; return ks.join(',');
  }, el || 30);
  console.log(html);
  await p.setViewportSize({ width:1900, height:800 }); await p.waitForTimeout(300);
  await p.screenshot({ path:__dirname + '/out/' + out + '.png', fullPage:true });
  console.log('errors', p.errs.slice(0, 3)); await b.close();
})();
