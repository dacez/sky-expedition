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
  const kill=e=>hit(e,e.hp*3+1,false,false);
  const roster=(troops,bosses)=>{
   const regular=en.filter(e=>e.hp>0&&!e.captain&&e.type!=='boss');
   assert.deepEqual([...new Set(regular.map(e=>e.type))].sort(),[...troops].sort());
   assert.deepEqual(chiefs().map(e=>e.type).sort(),[...bosses].sort());
   assert.deepEqual([...run.wave.alive].sort(),[...bosses].sort());
   assert(en.filter(e=>e.hp>0).length<=waveStats().cap)
  };
  const expect=[
   [['melee'],['archer','caster']],
   [['archer'],['melee']],
   [['caster'],['melee']],
   [companies,companies]
  ];
  for(let round=0;round<4;round++){
   CONFIG.game.maxEnemies=round===1?7:220;start('warrior');
   if(round===2){p.x=R;p.y=40}
   for(let i=0;i<4;i++){
    const [troops,bosses]=expect[i],now=run.wave.start;
    assert.equal(run.wave.number,i+1);roster(troops,[]);
    const size=en.length;
    elapsed=now+7;advanceWave();assert.equal(en.length,size,'no trickle');
    for(const age of [9,18,27,36,45,60]){
     elapsed=now+age;advanceWave();roster(troops,age<36?[]:bosses)
    }
    assert.equal(run.wave.number,i+1);
    chiefs().forEach(kill);advanceWave()
   }
   assert.equal(elapsed,240);assert.equal(run.captainKills,7);
   assert(isFinal());roster(companies,[]);
   const king=en.find(e=>e.type==='boss');assert(king);
   const progress=t=>{elapsed=run.wave.start+t;en=en.filter(e=>e.hp>0);advanceWave()};
   progress(4.99);roster(companies,[]);assert.equal(kingDamage(king),26);
   progress(5);roster(companies,companies);
   assert.equal(kingBonus(),60);assert.equal(kingArmor(),45);
   assert.equal(kingDamage(king),41.6);
   const max=king.hp;hit(king,100);assert.equal(max-king.hp,55);
   const [axe,bow,mage]=chiefs();
   progress(10);assert.deepEqual(chiefs(),[axe,bow,mage]);
   kill(bow);assert.equal(kingBonus(),40);assert.equal(kingArmor(),30);
   progress(14.999);roster(companies,['melee','caster']);
   progress(15);roster(companies,companies);assert(chiefs().includes(axe)&&chiefs().includes(mage));
   chiefs().forEach(kill);
   for(const e of en)if(e.type!=='boss'&&!e.captain)kill(e);
   progress(18);roster(companies,[]);
   progress(20);roster(companies,companies);
   obs=[];p.inv=100;autoStorm=false;
   for(const pt of [[R,R],[R,18],[18,R],[R*2-18,R]]){
    [p.x,p.y]=pt;zones=[];king.nextSlam=false;king.special=0;stoneAttack(king,.04);
    assert.equal(zones.length,10);
    for(const z of zones){
     assert(!z.slam&&inside(z.x,z.y,z.r)&&z.t===zones[0].t&&z.damage===kingDamage(king));
     assert(!zones.some(other=>z!==other&&dist(z,other)<2*z.r))
    }
   }
   const old=king.speed;king.hp*=.49;zones=[];stoneAttack(king,.7);
   assert(king.raging&&king.speed>old);assert.equal(zones.length,1);
   assert(zones[0].slam&&zones[0].damage>kingDamage(king));
   assert(king.windup>elapsed);
   zones=[];p.x=p.y=R;
   for(const e of chiefs()){
    e.x=p.x+(e.type==='melee'?50:180);e.y=p.y;e.cd=0;e.dir=Math.PI;
    leadCompany(e,.02)
   }
   assert.equal(shots.length,5);assert.equal(zones.filter(z=>z.slam).length,1);
   assert.equal(zones.filter(z=>!z.slam).length,2);
   if(round%2===0){
    kill(king);kill(chiefs()[0]);progress(30);roster(companies,['archer','caster'])
   }else chiefs().forEach(kill);
   step(.02);assert.equal(mode,'play');
   if(!run.kingSlain)kill(king);else chiefs().forEach(kill);
   step(.02);assert.equal(mode,'victory');assert.equal(run.captainKills,14);
   continueEndless();assert(run.endless);assert.equal(run.wave.number,6);
   elapsed+=36;for(let k=0;k<4;k++)advanceWave();roster(companies,companies);
   assert(!en.some(e=>e.type==='boss'));
  }
  start('warrior');assert.equal(run.wave.number,1);assert.equal(run.captainKills,0);
  const spawnReal=spawn;let calls=0;
  spawn=(...a)=>++calls===3?false:spawnReal(...a);
  beginWave(5);assert.equal(en.length,0);assert(!bossMade);
  spawn=spawnReal;elapsed+=.3;advanceWave();roster(companies,[]);assert(bossMade);
  spawn=(...a)=>a[1]&&a[0]==='caster'?false:spawnReal(...a);
  elapsed+=5;advanceWave();roster(companies,[]);
  spawn=spawnReal;elapsed+=.3;advanceWave();roster(companies,companies);
  console.log(innerWidth,innerHeight,'five formations, summons, cap, buffs, ten meteors, slam, victory and endless passed')
 }
 eval(src+'\n('+verify.toString()+')()')
}
