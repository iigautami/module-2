const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const root=path.resolve(__dirname,'..'),manifest=JSON.parse(fs.readFileSync(path.join(root,'reference/asset-manifest.json'),'utf8'));
let count=0;
for(const[file,entry]of Object.entries(manifest.files)){
  const target=path.resolve(root,file);
  assert.ok(target.startsWith(path.join(root,'public')+path.sep),'Asset paths stay inside public');
  assert.ok(fs.existsSync(target),`Missing asset: ${file}`);
  assert.ok(fs.realpathSync(target).startsWith(root+path.sep),`External asset link: ${file}`);
  const bytes=fs.readFileSync(target);assert.equal(bytes.length,entry.size,`Asset size changed: ${file}`);
  assert.equal(crypto.createHash('sha256').update(bytes).digest('hex'),entry.sha256,`Asset checksum changed: ${file}`);count++;
}
require('./verify-shared.cjs')();
console.log(`PASS: ${count} bundled assets, including fonts and their licence; all files present with matching checksums.`);
