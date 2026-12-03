const fs=require('node:fs'),path=require('node:path'),net=require('node:net');
const {spawn}=require('node:child_process');
const {setTimeout:delay}=require('node:timers/promises');
const root=path.resolve(__dirname,'..');process.chdir(root);
async function run(file,args=[],env=process.env){
  await new Promise((resolve,reject)=>{
    const child=spawn(process.execPath,[file,...args],{cwd:root,env,stdio:'inherit'});
    child.once('error',reject);child.once('exit',(code,signal)=>code===0?resolve():reject(new Error(`${path.basename(file)} failed (${signal||code})`)));
  });
}
async function unusedPort(){return new Promise((resolve,reject)=>{const server=net.createServer();server.once('error',reject);server.listen(0,'127.0.0.1',()=>{const port=server.address().port;server.close(()=>resolve(port));});});}
(async()=>{
  const full=process.argv.includes('--full'),vite=path.join(path.dirname(require.resolve('vite/package.json')),'bin/vite.js');
  await run('tools/verify-assets.cjs');
  await run(process.execPath,['--check','src/content.js']);
  await run(process.execPath,['--check','vite.config.js']);
  await run(vite,['build']);
  const port=await unusedPort(),url=`http://127.0.0.1:${port}`;
  const server=spawn(process.execPath,[vite,'preview','--host','127.0.0.1','--port',String(port),'--strictPort'],{cwd:root,stdio:['ignore','pipe','pipe']});
  let startup='',spawnError;server.stdout.on('data',c=>startup+=c);server.stderr.on('data',c=>startup+=c);server.on('error',e=>spawnError=e);
  const stop=()=>{if(server.exitCode===null&&!server.killed)server.kill();};
  const interrupt=()=>{stop();process.exit(130);};process.once('SIGINT',interrupt);process.once('SIGTERM',interrupt);
  try{
    let ready=false;
    for(let i=0;i<100;i++){
      if(spawnError)throw spawnError;
      if(server.exitCode!==null)throw new Error(`Preview failed: ${startup}`);
      try{const response=await fetch(url,{signal:AbortSignal.timeout(1000)});if(response.ok){ready=true;break;}}catch{}
      await delay(100);
    }
    if(!ready)throw new Error(`Preview did not start: ${startup}`);
    const tests=['verify.cjs',...(full?['verify-parity.cjs','verify-card-layout.cjs','verify-editor.cjs','verify-portrait-lessons.cjs','verify-drag-states.cjs','verify-slide-transitions.cjs','verify-lesson-picker.cjs']:[])];
    const env={...process.env,BASE_URL:url};
    for(const test of tests){console.log(`\nChecking ${test}`);await run(path.join('tools',test),[],env);}
    fs.writeFileSync('reference/handoff-verification.json',JSON.stringify({passed:true,mode:full?'full':'core',testedBuiltApp:true,node:process.version,tests,assetsVerified:true,checkedAt:new Date().toISOString()},null,2)+'\n');
    console.log('\nPASS: standalone checks completed against a temporary preview of the production build.');
  }finally{stop();process.removeListener('SIGINT',interrupt);process.removeListener('SIGTERM',interrupt);}
})().catch(e=>{console.error(e);process.exitCode=1;});
