// Run all regression suites. Exit nonzero if any platform fails.
const {spawnSync}=require('node:child_process');
const fs=require('node:fs'),path=require('node:path');
for(const file of fs.readdirSync(__dirname).filter(f=>f.endsWith('.cjs')&&f!=='verify.cjs')){
 const r=spawnSync(process.execPath,[path.join(__dirname,file)],{encoding:'utf8'});
 console.log(file,r.stdout.trim());
 if(r.status!==0){console.error(r.error||r.stderr);process.exitCode=1}
}
