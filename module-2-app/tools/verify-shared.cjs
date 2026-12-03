const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
module.exports=function verifyShared(){
  const root=path.resolve(__dirname,'..'),hashes=JSON.parse(fs.readFileSync(path.join(root,'reference/shared-source-hashes.json'),'utf8'));
  for(const[file,expected]of Object.entries(hashes))assert.equal(crypto.createHash('sha256').update(fs.readFileSync(path.join(root,file))).digest('hex'),expected,`Preserved shared file changed: ${file}`);
};
