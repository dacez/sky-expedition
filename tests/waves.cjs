const assert=require('node:assert/strict');
const html=require('node:fs').readFileSync(require('node:path').join(__dirname,'../index.html'),'utf8');
const src=html.split('<script>')[1].split('</script>')[0];
for(const [innerWidth,innerHeight] of [[390,844],[1280,720]]){
 const elements={},noop=()=>{},devicePixelRatio=2,window={},addEventListener=noop,requestAnimationFrame=noop,Image=class{};
 const document={addEventListener:noop,getElementById:id=>elements[id]??={
  style:{setProperty:noop},classList:{add:noop,remove:noop,toggle:noop},getContext:()=>({}),
  innerHTML:'',querySelector:()=>null,addEventListener:noop
 }};
 const Math=Object.create(global.Math);let seed=287;
 Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
 function verify(){
  stage={render:noop};resize();CONFIG.feedback.sound=0;
  const chiefs=()=>en.filter(e=>e.captain&&e.hp>0);
  const trio=()=>assert.deepEqual(chiefs().map(e=>e.type).sort(),[...companies].sort());
  const regular=()=>companies.forEach(t=>assert(en.some(e=>e.type===t&&!e.captain)));
  const kill=e=>hit(e,e.hp*2+1,false,false);
  for(let round=0;round<4;round++){
   CONFIG.game.maxEnemies=round===1?7:220;start('warrior');
   if(round===2){CONFIG.game.maxEnemies=220;p.x=R;p.y=40}
   let previous=0;
   for(let i=1;i<FINAL_WAVE;i++){
    assert.equal(run.wave.number,i);regular();assert(!chiefs().length);
    const now=run.wave.start;
    const size=en.length;
    elapsed=now+7;advanceWave();assert.equal(en.length,size,'no trickle');
    for(const age of [9,18,27,36,45]){elapsed=now+age;advanceWave()}
    trio();assert(!en.some(e=>e.type==='boss'));assert(en.length<=waveStats().cap);
    const health=chiefs().reduce((n,e)=>n+e.hp,0);assert(health>previous);previous=health;
    elapsed=now+60;advanceWave();assert.equal(run.wave.number,i);
    for(const e of chiefs())kill(e);
    advanceWave();assert.equal(run.wave.number,i+1)
   }
   assert.equal(elapsed,300);assert.equal(run.captainKills,15);
   regular();trio();const king=en.find(e=>e.type==='boss');assert(king);
   assert.equal(en.filter(e=>e.type==='boss').length,1);
   const max=king.hp;hit(king,100);assert.equal(max-king.hp,55);assert.equal(kingArmor(),45);assert(king.max>1800&&king.speed>95&&king.damage>20);
   const old=king.speed;king.hp*=.49;stoneAttack(king,.7);
   assert(king.raging&&king.speed>old);assert.equal(zones.length,4);
   zones=[];obs=[];p.inv=100;autoStorm=false;
   for(const e of chiefs()){
    e.x=p.x+(e.type==='melee'?50:180);e.y=p.y;e.cd=0;e.dir=Math.PI;
    leadCompany(e,.02)
   }
   assert.equal(shots.length,5);assert.equal(zones.filter(z=>z.slam).length,1);
   assert.equal(zones.filter(z=>!z.slam).length,2);
   if(round%2===0)kill(king);else chiefs().forEach(kill);
   step(.02);assert.equal(mode,'play');
   if(!run.kingSlain)kill(king);else chiefs().forEach(kill);
   step(.02);assert.equal(mode,'victory');assert.equal(run.captainKills,18);
   continueEndless();assert(run.endless);assert.equal(run.wave.number,7);regular();
   elapsed+=36;for(let k=0;k<4;k++)advanceWave();trio();assert(!en.some(e=>e.type==='boss'));
  }
  start('warrior');assert.equal(run.wave.number,1);assert.equal(run.captainKills,0);
  // A failed critical placement must not leave part of the group on the map.
  const spawnReal=spawn;let calls=0;
  spawn=(...a)=>++calls===3?false:spawnReal(...a);
  beginWave(6);assert.equal(en.length,0);assert(!bossMade);
  spawn=spawnReal;elapsed+=.3;advanceWave();regular();trio();assert(bossMade);
  console.log(innerWidth,innerHeight,'waves, cap, retry, captains, enrage, both kill orders and endless passed')
 }
 eval(src+'\n('+verify.toString()+')()')
}
