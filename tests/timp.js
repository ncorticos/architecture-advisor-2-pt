// An imported model (OBJ and GLB) read on its own faces in the surface lenses.
const L = require('./lib'), fs = require('fs'), path = require('path');
const out = path.join(__dirname, 'out'); fs.mkdirSync(out, { recursive: true });
/* the model, Z-up metres: a 10 × 6 gabled house (eaves 6, ridge 8, ridge along x) and a 3 × 3 × 11 tower south-east of it */
const Q = [];
const box = (x0, y0, z0, x1, y1, z1, top = true) => {
  Q.push([[x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1]]);   // south
  Q.push([[x1, y1, z0], [x0, y1, z0], [x0, y1, z1], [x1, y1, z1]]);   // north
  Q.push([[x1, y0, z0], [x1, y1, z0], [x1, y1, z1], [x1, y0, z1]]);   // east
  Q.push([[x0, y1, z0], [x0, y0, z0], [x0, y0, z1], [x0, y1, z1]]);   // west
  Q.push([[x0, y1, z0], [x1, y1, z0], [x1, y0, z0], [x0, y0, z0]]);   // floor
  if (top) Q.push([[x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]]);
};
box(0, 0, 0, 10, 6, 6, false);
Q.push([[0, 0, 6], [10, 0, 6], [10, 3, 8], [0, 3, 8]]);   // south slope
Q.push([[10, 6, 6], [0, 6, 6], [0, 3, 8], [10, 3, 8]]);   // north slope
Q.push([[10, 0, 6], [10, 6, 6], [10, 3, 8]]);             // east gable
Q.push([[0, 6, 6], [0, 0, 6], [0, 3, 8]]);                // west gable
box(11, -5, 0, 14, -2, 11);
/* OBJ, Y-up as SketchUp and Blender write it */
const V = [], F = [];
Q.forEach(q => { const ix = q.map(p => { V.push(p); return V.length; }); F.push(ix); });
fs.writeFileSync(path.join(out, 'imp.obj'), V.map(p => `v ${p[0]} ${p[2]} ${-p[1]}`).join('\n') + '\n' + F.map(f => 'f ' + f.join(' ')).join('\n') + '\n');
/* GLB, the same triangles, Y-up */
const pos = [], idx = [];
Q.forEach(q => { const b0 = pos.length / 3; q.forEach(p => pos.push(p[0], p[2], -p[1])); for (let k = 1; k + 1 < q.length; k++) idx.push(b0, b0 + k, b0 + k + 1); });
const pb = Buffer.from(new Float32Array(pos).buffer), ib = Buffer.from(new Uint16Array(idx).buffer), ibp = Buffer.concat([ib, Buffer.alloc((4 - ib.length % 4) % 4)]);
const bin = Buffer.concat([pb, ibp]);
const mn = [0, 1, 2].map(k => Math.min(...pos.filter((_, i) => i % 3 === k))), mx = [0, 1, 2].map(k => Math.max(...pos.filter((_, i) => i % 3 === k)));
const gj = { asset: { version: '2.0' }, scene: 0, scenes: [{ nodes: [0] }], nodes: [{ mesh: 0, translation: [5, 0, 0] }], meshes: [{ primitives: [{ attributes: { POSITION: 0 }, indices: 1 }] }],
  buffers: [{ byteLength: bin.length }], bufferViews: [{ buffer: 0, byteOffset: 0, byteLength: pb.length }, { buffer: 0, byteOffset: pb.length, byteLength: ib.length }],
  accessors: [{ bufferView: 0, componentType: 5126, count: pos.length / 3, type: 'VEC3', min: mn, max: mx }, { bufferView: 1, componentType: 5123, count: idx.length, type: 'SCALAR' }] };
let js = Buffer.from(JSON.stringify(gj)); js = Buffer.concat([js, Buffer.alloc((4 - js.length % 4) % 4, 0x20)]);
const hdr = Buffer.alloc(12); hdr.writeUInt32LE(0x46546C67, 0); hdr.writeUInt32LE(2, 4); hdr.writeUInt32LE(12 + 8 + js.length + 8 + bin.length, 8);
const ch = (len, ty) => { const h = Buffer.alloc(8); h.writeUInt32LE(len, 0); h.writeUInt32LE(ty, 4); return h; };
fs.writeFileSync(path.join(out, 'imp.glb'), Buffer.concat([hdr, ch(js.length, 0x4E4F534A), js, ch(bin.length, 0x004E4942), bin]));

(async () => {
  const [file, tag, study] = process.argv.slice(2), b = await L.launch(), p = await L.page(b, file);
  await p.setInputFiles('#inpStudyFile', __dirname + '/studies/' + study); await p.waitForTimeout(2500);
  for (const ext of ['obj', 'glb']) {
    await p.setInputFiles('#inpModelFile', path.join(out, 'imp.' + ext)); await p.waitForTimeout(600);
    console.log(ext, 'status:', await p.evaluate(() => document.querySelector('#importStatus').textContent));
    await p.evaluate(() => document.querySelector('#btnImportAdopt').click()); await p.waitForTimeout(400);
    await L.tab(p, 'sunrad'); await p.waitForTimeout(1500);
    const r = await p.evaluate(() => eval(`(() => { const G = sfGeo(null, true), F = G.F0.faces;
      const by = {}; F.forEach(f => { const k = f.kind + (f.imp ? '*' : ''); by[k] = (by[k] || 0) + 1; });
      return { by, area: F.reduce((a, f) => a + f.area, 0).toFixed(1), walls: F.filter(f => f.kind === 'wall').map(f => f.face + ':' + f.area.toFixed(1)).join(' '),
        roofs: F.filter(f => f.kind === 'roof').map(f => Math.round(f.tilt) + '°' + (f.az === null ? '' : Math.round(f.az)) + ':' + f.area.toFixed(1)).join(' ') }; })()`));
    console.log(ext, JSON.stringify(r));
    await p.screenshot({ path: path.join(out, 'imp-' + (tag || 'x') + '-' + ext + '.png'), fullPage: false });
  }
  /* off: back to the plan's faces */
  await p.evaluate(() => { const c = document.querySelector('#chkImportReal'); c.checked = false; c.dispatchEvent(new Event('change')); });
  await L.tab(p, 'sunrad'); await p.waitForTimeout(1200);
  console.log('off', await p.evaluate(() => eval('sfGeo(null, true).F0.faces.filter(f => f.imp).length')));
  for (const k of ['outtemp', 'daylight', 'noise']) { await p.evaluate(() => { const c = document.querySelector('#chkImportReal'); c.checked = true; c.dispatchEvent(new Event('change')); });
    await L.tab(p, k); await p.waitForTimeout(1200); }
  console.log('errors', p.errs.slice(0, 6)); await b.close();
})();
