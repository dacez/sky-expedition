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
  const reset=()=>{
   start('warrior');en=[];obs=[];autoStorm=false;CONFIG.warrior.critChance=0;CONFIG.progression.sunChance=0
  };
  const mob=(dx,dy,hp=500)=>{
   const o={x:p.x+dx,y:p.y+dy,r:15,hp,max:hp,type:'melee'};en.push(o);return o
  };
  reset();
  // Inspect the pickup on the actual drawing path for both viewports.
  const fills=[];
  Object.assign(ctx,{save:noop,restore:noop,translate:noop,scale:noop,rotate:noop,
   beginPath:noop,arc:noop,moveTo:noop,lineTo:noop,closePath:noop,stroke:noop,
   createRadialGradient:()=>({addColorStop:noop}),fill(){fills.push(this.fillStyle)}});
  cam={x:p.x-viewW/2,y:p.y-viewH/2};
  run.suns.push({x:p.x,y:p.y,born:0});sunMarks();
  assert(fills.includes('#ed1236')&&fills.includes('#ffffff'),'red health orb with white plus');
  run.suns=[];
  const saved=clone(CONFIG);saved.upgrades.killHeal=.5;
  assert.equal(migrateConfig(saved).upgrades.killHeal,.5);
  const c=CONFIG.progression;c.sunChance=1;
  const x=mob(30,0,1);hit(x,1);
  assert.equal(run.suns.length,1);assert.equal(orbs[0].value,1);
  elapsed=.5;collectXP(.2);
  assert.equal(run.xp,1);assert.equal(run.suns.length,1);
  p.hp-=12;collectXP(.2);assert.equal(run.suns.length,0);
  assert.equal(p.hp,p.max-4);assert.equal(run.sunTotal,8);
  c.sunChance=1e-20;
  for(let i=1;i<50;i++)dropSun(x);
  assert.equal(run.suns.length,0);dropSun(x);assert.equal(run.suns.length,1);
  elapsed+=1;collectXP(.2);assert.equal(p.hp,p.max);assert.equal(run.sunTotal,12);
  reset();
  run.skills.shock=4;
  const line=Array.from({length:7},(_,i)=>mob(i*135,0,20));
  hit(line[0],100);
  for(let j=0;j<8;j++){elapsed+=.14;passiveTick(.04)}
  assert.equal(kills,6);assert(line[6].hp>0);
  assert.equal(run.blasts.length,0);assert.equal(orbs.length,6);
  reset();
  run.skills.back=1;
  const rear=mob(-180,0),side=mob(0,-160),far=mob(0,235);
  for(let i=0;i<4;i++)applyCut(runStats(),0,135,.6,skillValues('back'),null);
  assert(rear.hp<rear.max&&side.hp<side.max);assert.equal(far.hp,far.max);
  assert.equal(run.procs.back,1);assert(fx.some(f=>f.spin));
  reset();
  run.skills.follow=1;
  const near=mob(100,0,2000),behind=mob(215,0),blocked=mob(302,0);
  obs=[{x:p.x+256,y:p.y-120,w:30,h:240,hp:100,stone:true}];
  for(let i=0;i<5;i++)applyCut(runStats(),0,135,.6,null,skillValues('follow'));
  assert.equal(run.swords.length,3);
  for(let i=0;i<15;i++){elapsed+=.04;passiveTick(.04)}
  assert.equal(behind.hp,behind.max-32*.95);assert.equal(blocked.hp,blocked.max);
  assert.equal(run.swords.length,0);assert.equal(run.procs.follow,1);
  CONFIG.warrior.critChance=1;CONFIG.upgrades.critChanceCap=1;
  run.skills.follow=4;applyCut(runStats(),0,135,.6,null,skillValues('follow'));
  assert.equal(run.swords.length,6);
  beginWave(2);assert(!run.swords.length&&!run.blasts.length);
  console.log(innerWidth,innerHeight,'XP, red drops, health cap, chain depth, spin, crit, piercing, walls and reset passed')
 }
 eval(src+'\n('+verify.toString()+')()')
}
