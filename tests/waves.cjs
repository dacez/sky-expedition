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
  assert.equal(CONFIG.upgrades.killHeal,.5);
  assert.equal(CONFIG.upgrades.killHealCap,1.5);
  assert.equal(CONFIG.upgrades.healPerSecondCap,4);
  const old=clone(CONFIG);delete old.waves.count1;delete old.progression.sunHeal;Object.assign(old.upgrades,{killHeal:1,killHealCap:3,healPerSecondCap:8});
  assert.deepEqual(migrateConfig(old).upgrades,CONFIG.upgrades);
  start('warrior');p.hp=100;
  for(let i=1;i<=3;i++){
   options=[{k:'killHeal',kind:'attribute',n:'击杀回血'}];mode='upgrade';chooseUpgrade(0);
   assert.equal(run.b.killHeal,.5*i);
   const hp=p.hp;kill(en[i]);assert.equal(p.hp-hp,.5*i)
  }
  assert(!availableUpgrades().some(o=>o.k==='killHeal'));
  kill(en[0]);assert.equal(p.hp,104);
  function relic(){
   assert.equal(mode,'upgrade');
   assert.deepEqual(options.map(o=>o.k),['bane','bolt','tide']);
   const rank=run.relics.bolt;
   chooseUpgrade(1);
   assert.equal(run.relics.bolt,rank+1);
   assert.equal(mode,'play')
  }
  const four=['melee','archer','caster','priest'];
  assert.equal(FINAL_WAVE,4);
  assert(validGrowth(DEFAULT_CONFIG));
  const legacy=clone(DEFAULT_CONFIG);
  Object.assign(legacy.waves,{count4:288,count5:42,cap5:184,hp5:2.4,damage5:1.62});
  legacy.warrior.damage=48;
  const migrated=migrateConfig(legacy);
  assert.equal(migrated.warrior.damage,48);
  assert.deepEqual(migrated.waves,{...DEFAULT_CONFIG.waves,count4:42,cap4:184});
  assert.equal(LABELS.waves.length,Object.keys(migrated.waves).length+1);
  assert.equal(legacy.waves.count4,288);
  const expect=[
   [['melee'],['melee','priest'],72],
   [['melee','archer'],['melee','archer','priest'],144],
   [companies,four,216]
  ];
  // Test the exact arrival kill and the new leader attacks in isolation.
  for(let wave=1;wave<=3;wave++){
   start('warrior');obs=[];resetCamera();beginWave(wave);
   const needed=Math.ceil(expect[wave-1][2]/3);
   for(let j=0;j<needed;j++){
    assert.equal(chiefs().length,0);kill(en[0]);advanceWave()
   }
   const rosterNow=chiefs();
   assert.deepEqual(rosterNow.map(e=>e.type),expect[wave-1][1]);hud();assert(!$('chiefStrip').hidden);
   for(const e of rosterNow){
    assert(seen(e.x,e.y,0)&&dist(e,p)>230);
    assert(e.max>400);assert.equal($('chiefStatus-'+e.type).textContent,'100%');
    hit(e,e.max*.25);hud();assert.equal($('chiefStatus-'+e.type).textContent,'75%')
   }
   const bow=rosterNow.find(e=>e.type==='archer');
   if(wave>=2){
    assert(bow);
    Object.assign(bow,{x:p.x-200,y:p.y,dir:0,cd:0});
    leadCompany(bow,.01);assert(bow.move);assert.equal(shots.length,0);
    leadCompany(bow,.45);assert.equal(shots.length,0);
    bow.dir=1;leadCompany(bow,.16);
    assert.equal(shots.length,wave>=3?7:5);
    assert(shots.every(q=>q.royal));assert.equal(shots[Math.floor(shots.length/2)].vy,0);
   }
   {
    const axe=rosterNow.find(e=>e.type==='melee');
    Object.assign(axe,{x:R-191,y:R,cd:0,dir:0});leadCompany(axe,.01);
    assert(axe.move);p.y+=140;leadCompany(axe,.7);assert.equal(axe.x,R-191);
    leadCompany(axe,.2);assert(axe.x>R-191&&axe.x<R);
    leadCompany(axe,.12);assert.equal(axe.x,R);assert.equal(axe.y,R);
    assert.equal(zones.length,1);assert(zones[0].slam);
    zones=[];p.y=R;
    Object.assign(axe,{x:R-191,y:R,cd:0,windup:0,dir:0});leadCompany(axe,.01);
    for(let j=0;j<25;j++)leadCompany(axe,.04);
    assert(Math.abs(dist(axe,p)-70)<.01);
    assert.equal(zones.length,1);assert.equal(zones[0].x,R);assert.equal(zones[0].y,R);
    assert.equal(zones[0].r,99);assert.equal(zones[0].max,.32);
    kill(axe);assert.equal(zones.length,0);
   }
   if(wave>=3){
    const mage=rosterNow.find(e=>e.type==='caster');
    Object.assign(mage,{x:R-200,y:R,dir:0,cd:0});leadCompany(mage,.01);
    assert.equal(zones.length,3);assert.equal(new Set(zones.map(z=>z.t)).size,3)
   }
   const priest=rosterNow.find(e=>e.type==='priest');
   priest.cd=0;priest.hp=priest.max*.2;
   leadCompany(priest,.01);assert.equal(priest.prayer,priest);
   leadCompany(priest,.7);assert(priest.hp>priest.max*.2);
   kill(priest);hud();assert.equal($('chiefStatus-priest').textContent,'击破');
   elapsed+=1.4;hud();assert($('chief-priest').hidden);
  }
  for(let round=0;round<4;round++){
   CONFIG.game.maxEnemies=round===1?8:220;start('warrior');
   if(round===2){p.x=R;p.y=40}
   for(let i=0;i<expect.length;i++){
    const [troops,bosses,total]=expect[i];
    assert.equal(run.wave.number,i+1);roster(troops,[]);
    const now=run.wave.start,units=en.slice();
    if(round===3)elapsed+=7200;
    advanceWave();assert.deepEqual(en,units);
    let count=0;
    while(run.wave.reserve||!run.wave.arrived){
     const foot=en.filter(e=>!e.captain);
     assert(foot.length>0&&foot.every(e=>troops.includes(e.type)));
     count+=foot.length;assert(count<=total);
     foot.forEach(kill);advanceWave()
    }
    assert.equal(run.wave.number,i+1);
    roster(en.some(e=>!e.captain)?[...new Set(en.filter(e=>!e.captain).map(e=>e.type))]:[],bosses);
    const last=en.filter(e=>!e.captain);assert(last.every(e=>troops.includes(e.type)));
    assert.equal(count+last.length,total);
    if(last.length){
     chiefs().forEach(kill);advanceWave();assert.equal(run.wave.number,i+1);
     last.forEach(kill)
    }else chiefs().forEach(kill);
    advanceWave();assert.equal(run.wave.number,i+2);
    if(round!==3)assert.equal(elapsed,now)
   }
   assert.equal(run.captainKills,9);
   assert(isSiege());roster(companies,four);
   assert.equal(en.length,Math.min(41,waveStats().cap));
   assert.equal(run.wave.number,4);
   assert.equal(en.filter(e=>e.type==='boss').length,1);
   const king=en.find(e=>e.type==='boss');assert(king);
   const progress=t=>{elapsed=run.wave.start+t;en=en.filter(e=>e.hp>0);advanceWave()};
   const initialGuards=chiefs();
   assert.equal(king.max,5400*1.30**3);
   progress(4.99);roster(companies,four);assert.equal(kingDamage(king),26*1.15**3*1.8);
   progress(5);roster(companies,four);assert.deepEqual(chiefs(),initialGuards);
   assert.equal(kingBonus(),80);assert.equal(kingArmor(),60);
   assert.equal(kingDamage(king),26*1.15**3*1.8);
   const max=king.hp;hit(king,100);assert.equal(max-king.hp,40);
   const [axe,bow,mage,priest]=chiefs();
   for(const t of [king,priest,mage,bow,axe]){
    for(const e of en)e.hp=e.max;
    const troop=en.find(e=>!e.captain&&e!==king);
    troop.hp=1; t.hp=t.max*.25;
    const other=t===axe?mage:axe;other.hp=other.max*.5;
    const before=t.hp;
    priest.cd=0;leadCompany(priest,.01);assert.equal(priest.prayer,t);
    leadCompany(priest,.7);assert.equal(t.hp,before+Math.min(350,Math.round(t.max*.22)));
    assert.equal(troop.hp,1);assert.equal(other.hp,other.max*.5);
    leadCompany(priest,.5);assert.equal(priest.prayer,null)
   }
   for(const e of en)e.hp=e.max;
   bow.hp-=1;priest.cd=0;leadCompany(priest,.01);leadCompany(priest,.7);assert.equal(bow.hp,bow.max);
   bow.hp-=5;priest.cd=0;leadCompany(priest,.01);
   progress(10);assert.deepEqual(chiefs(),[axe,bow,mage,priest]);
   kill(bow);leadCompany(priest,.7);assert(bow.hp<=0);assert.equal(kingBonus(),60);assert.equal(kingArmor(),45);
   progress(14.999);roster(companies,['melee','caster','priest']);
   progress(15);roster(companies,four);assert(chiefs().includes(axe)&&chiefs().includes(mage));
   chiefs().forEach(kill);
   for(const e of en)if(e.type!=='boss'&&!e.captain)kill(e);
   progress(18);roster(companies,[]);
   progress(20);roster(companies,four);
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
   assert.equal(shots.length,0);const archer=chiefs().find(e=>e.type==='archer');assert(archer.move);leadCompany(archer,.46);
   assert.equal(shots.length,5);assert.equal(zones.filter(z=>z.slam).length,1);
   assert.equal(zones.filter(z=>!z.slam).length,2);
   if(round%2===0){
    kill(king);kill(chiefs()[0]);progress(30);roster(companies,['archer','caster','priest'])
   }else chiefs().forEach(kill);
   step(.02);assert.equal(mode,'play');
   if(!run.kingSlain)kill(king);else chiefs().forEach(kill);
   step(.02);assert.equal(mode,'victory');assert.equal(run.captainKills,18);
   continueEndless();relic();assert(run.endless);assert.equal(run.wave.number,5);
   roster(companies,four);
   assert(!en.some(e=>e.type==='boss'));
   assert.deepEqual(run.wave.plan.chiefs,four);
  }
  start('warrior');assert.equal(run.wave.number,1);assert.equal(run.captainKills,0);
  const spawnReal=spawn;let calls=0;
  spawn=(...a)=>++calls===3?false:spawnReal(...a);
  beginWave(4);assert.equal(en.length,0);assert(!bossMade);
  spawn=(...a)=>a[1]&&a[0]==='caster'?false:spawnReal(...a);
  elapsed+=.3;advanceWave();roster([],[]);assert(!bossMade);assert.equal(en.length,0);
  spawn=spawnReal;elapsed+=.3;advanceWave();roster(companies,four);assert(bossMade);
  chiefs().forEach(kill);
  spawn=(...a)=>a[1]&&a[0]==='caster'?false:spawnReal(...a);
  elapsed+=5;advanceWave();roster(companies,[]);
  spawn=spawnReal;elapsed+=.3;advanceWave();roster(companies,four);
  // V0.45 saves had four independent stages and linear increments.
  const saved=clone(DEFAULT_CONFIG);
  Object.assign(saved.waves,{hp2:1.2,hp3:1.4,damage2:1.1,damage3:1.2});
  delete saved.endless.hpGrowth;delete saved.endless.damageGrowth;
  Object.assign(saved.endless,{hpPerMinute:.25,damagePerMinute:.12});
  saved.warrior.damage=49;
  const next=migrateConfig(saved);
  assert.equal(next.warrior.damage,49);
  assert.deepEqual(next.waves,DEFAULT_CONFIG.waves);
  assert.deepEqual(next.endless,DEFAULT_CONFIG.endless);
  assert.equal(LABELS.endless.length,Object.keys(next.endless).length+1);
  const near=(a,b)=>assert(Math.abs(a/b-1)<1e-8,a+' vs '+b);
  for(const role of ['warrior','mage']){
   start(role);autoStorm=false;obs=[];p.inv=1000;
   let previous,priorKing;
   const check=(a,b,h,d)=>{near(a.max/b.max,h);near(a.damage/b.damage,d)};
   for(let n=1;n<=4;n++){
    beginWave(n);
    if(n<4){
     while(!run.wave.arrived){
      en.filter(e=>!e.captain).forEach(kill);advanceWave()
     }
    }
    const axe=chiefs().find(e=>e.type==='melee');
    if(previous)check(axe,previous,1.30,1.15);
    previous=axe
   }
   priorKing=en.find(e=>e.type==='boss');
   let soldier=en.find(e=>!e.captain&&e.type==='melee'&&!e.elite);
   kill(priorKing);chiefs().forEach(kill);step(.02);
   assert.equal(mode,'victory');continueEndless();relic();
   const state=run;
   // No time skips or manual wave resets between 5 and 17.
   for(let n=5;n<=16;n++){
    assert.equal(mode,'play');assert.equal(run,state);assert.equal(run.wave.number,n);
    assert.equal(p.role,role);assert(!run.kingSlain);
    roster(companies,four);hud();
    assert.equal($('timer').textContent,'∞ '+n+'波');
    assert(runPanel().includes('第 '+n+' 波'));
    const axe=chiefs().find(e=>e.type==='melee');
    check(axe,previous,1.30,1.15);previous=axe;
    const troop=en.find(e=>!e.captain&&e.type==='melee'&&!e.elite);
    check(troop,soldier,1.30,1.15);soldier=troop;
    const kings=en.filter(e=>e.type==='boss');
    assert.equal(kings.length,n%4===0?1:0);
    if(n%4===0){
     const k=kings[0];check(k,priorKing,1.30**4,1.15**4);priorKing=k;
     assert.equal(kingArmor(),60);assert.equal(kingBonus(),80);
     kill(axe);elapsed+=5;advanceWave();roster(companies,four);
     const summoned=chiefs().find(e=>e.type==='melee');
     assert.notEqual(summoned,axe);check(summoned,axe,1,1);
     if(n===12){
      chiefs().forEach(kill);step(.01);assert.equal(run.wave.number,n);kill(k)
     }else{
      kill(k);elapsed+=6;advanceWave();assert(run.kingSlain);
      assert.equal(run.wave.number,n);chiefs().forEach(kill)
     }
     step(.01);relic()
    }else{
     let groups=0;
     while(run.wave.number===n){
      assert(++groups<100);en.forEach(kill);advanceWave()
     }
    }
    assert.equal(run.wave.number,n+1);assert.equal(mode,'play')
   }
  }
  console.log(innerWidth,innerHeight,'both heroes: geometric stats, all 4 leaders, kings at 4/8/12/16 and seamless wave 17 passed')
  console.log(innerWidth,innerHeight,'immediate clear, half healing, priest, four formations, summons, cap, buffs, ten meteors, slam, victory and endless passed')
 }
 eval(src+'\n('+verify.toString()+')()')
}
