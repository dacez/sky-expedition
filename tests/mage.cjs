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
  const readyMage=()=>{
   start('mage');obs=[];en=[];p.inv=1000;autoStorm=false;
   CONFIG.mage.critChance=0;
   assert.equal(p.max,CONFIG.mage.hp);
   assert.equal(heroKit().storm.name,'万雷天降')
  };
  const dummy=(x,y)=>{
   assert(spawn('melee',false,true));
   return Object.assign(en.at(-1),{x:p.x+x,y:p.y+y,speed:0,hp:9999,max:9999,cd:100})
  };
  readyMage();
  const chain=[dummy(140,0),dummy(220,0),dummy(300,0),dummy(380,0)];
  step(.02);assert(p.cast&&!p.cast.fired);assert(!run.swings);
  for(let i=0;i<4;i++)step(.04);
  assert.equal(run.swings,1);assert(!p.cut);assert.equal(chain.filter(e=>e.hp<9999).length,3);
  run.skills.shock=1;lightning(chain[0],runStats());assert(chain[3].hp<9999);
  run.skills.follow=1;
  for(let j=0;j<4;j++)lightning(chain[0],runStats());
  assert.equal(run.procs.follow,1);assert(!run.swords.length&&!run.blasts.length);
  readyMage();const front=dummy(100,0),far=dummy(204,0);
  obs=[{x:1150,y:950,w:20,h:100,hp:Infinity,stone:true}];
  lightning(front,runStats());assert.equal(far.hp,9999);
  const hp=front.hp;skill();assert(p.sky&&p.shield>0);assert.equal(far.hp,9999);assert(front.hp<hp);
  skill();assert.equal(run.skillUses,1);
  const x=p.x;keys.add('a');for(let i=0;i<8;i++)step(.04);keys.clear();assert(p.x<x&&p.sky);
  for(let i=0;i<60;i++)step(.04);assert(!p.sky&&!p.shield&&p.cd>0);
  readyMage();run.skills.back=1;
  const close=dummy(60,0);
  shots=[{x:p.x+50,y:p.y,enemy:true,life:1,r:5,vx:-70,vy:0}];
  step(.04);assert.equal(run.parries,1);assert(close.x>p.x+60);assert(run.procs.back);
  readyMage();autoStorm=true;dummy(230,40);step(.04);assert(p.sky);
  for(let i=0;i<60;i++){
   const opts=availableUpgrades();assert.equal(opts.length,3);
   for(const o of opts){
    assert(!/剑|挥|斩|NaN|undefined/.test(o.n+o.d+upgradeInfo(o).join('')));
    assert(cardArt(o.k,1).includes('svg'))
   }
  }
  const mageStats=runPanel();
  assert(mageStats.includes('雷印引爆')&&!mageStats.includes('剑刃风暴'));
  finish(false);assert($('overlay').innerHTML.includes('data-role="mage"'));
  start('warrior');assert(!isMage()&&!p.sky&&!p.cast);assert.equal(heroKit().storm.name,'剑刃风暴');
  console.log(innerWidth,innerHeight,'mage chain, obstacles, wards, lightning, cards, replay and class reset passed')
 }
 eval(src+'\n('+verify.toString()+')()')
}
