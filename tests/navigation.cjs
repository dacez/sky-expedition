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
  const wall=(x,y,w,h)=>({x,y,w,h,hp:Infinity,stone:true});
  const reset=()=>{start('warrior');autoStorm=false;p.inv=p.cd=p.atk=10000;obs=[];en=[];run.wave.reserve=60};
  const types=['melee','archer','caster','priest','boss'];
  reset();
  let passes=0;
  for(let roll=0;roll<20;roll++){
   map();
   assert.equal(shore.length,12);
   assert(shore.every(a=>inside(a.x,a.y)));
   for(const b of banks){
    for(const r of [15,18,32,54]){
     const x=b.x+b.u*b.len/2,y=b.y+b.v*b.len/2;
     assert(!inside(x+b.nx,y+b.ny));
     const [px,py]=project(x+b.nx*50,y+b.ny*50,r);
     assert(inside(px,py,r));
     assert(Math.abs(Math.hypot(x-px,y-py)-r)<.03);
     const [ax,ay]=project(b.x,b.y,r);
     assert(inside(ax,ay,r));
     assert(bossLane({x:px,y:py},{x:ax,y:ay},r))
    }
   }
   assert(obs.every(o=>o.stone&&o.hp===Infinity));
   assert.equal(obs.length,8);
   assert.deepEqual(new Set(obs.map(o=>o.kind)),new Set(['rift','scree','summit','temple']));
   for(const o of obs){
    assert(!blocks(R,R,CONFIG.map.safeCenter,o));
    assert(blocks(o.cx,o.cy,5,o));
    assert(!blocks(o.x,o.y,1,o));
    for(const f of o.faces){
     const mid={x:(f.a.x+f.b.x)/2,y:(f.a.y+f.b.y)/2};
     assert(o.verts.every(v=>v.x*f.x+v.y*f.y<=f.c+.001));
     for(const r of [6,18,32]){
      const at=d=>({x:mid.x+f.x*d,y:mid.y+f.y*d});
      assert(!blocks(at(r+.2).x,at(r+.2).y,r,o));
      assert(blocks(at(r-.2).x,at(r-.2).y,r,o));
      assert(!bossLane(at(r+2),{x:o.cx,y:o.cy},r));
     }
    }
   }
   assert(bossLane({x:1024,y:800},{x:1024,y:245},32),'canyon must admit the king');
   for(const r of [15,17,26.35,32]){
    for(let j=0;j<6;j++){
     const point=rad=>{
      for(;;){
       const x=Math.random()*W,y=Math.random()*H;
       if(free(x,y,rad))return {x,y}
      }
     };
     Object.assign(p,point(p.r));
     const e={...point(r),r,speed:135};
     for(let i=0;i<850&&dist(e,p)>e.r+p.r+4;i++){
      const prev={x:e.x,y:e.y};
      elapsed+=.04;pursue(e,.04);
      assert(bossLane(prev,e,r));assert(dist(prev,e)<=5.401)
     }
     assert(dist(e,p)<=e.r+p.r+4,JSON.stringify({roll,r,e:[e.x,e.y],p:[p.x,p.y]}));passes++
    }
   }
  }
  // The player is outside the closed end of a U. Monsters must initially
  // move away, turn two corners and then close in, even with reserves left.
  for(const type of types)for(const captain of (type==='boss'?[false]:type==='priest'?[true]:[false,true])){
   reset();assert(spawn(type,captain,true));
   const e=en[0];Object.assign(e,{x:1000,y:980,cd:1000,special:1000});
   Object.assign(p,{x:1000,y:795});
   obs=[wall(855,855,290,44),wall(855,899,44,240),wall(1101,899,44,240)];
   let escaped=false,found=false;
   for(let i=0;i<500;i++){
    const prev={x:e.x,y:e.y};step(.04);
    assert(bossLane(prev,e,e.r));assert(dist(prev,e)<e.speed*.04+.001);
    if(e.y>1138)escaped=true;
    if(clear(e,p)&&dist(e,p)<(type==='boss'||type==='melee'?78:310)){found=true;break}
   }
   assert(escaped&&found,type+' captain='+captain+' did not navigate the U')
  }
  // A moving target changes sides while the pack is rounding a corner.
  reset();run.wave.reserve=0;run.wave.arrived=true;
  obs=[wall(882,863,46,300),wall(928,863,95,46)];
  for(let i=0;i<12;i++){
   assert(spawn('melee',false,true));
   Object.assign(en[i],{x:680+i%3*45,y:910+Math.floor(i/3)*48,cd:1000})
  }
  for(let i=0;i<310;i++){
   Object.assign(p,{x:1080,y:Math.min(1120,930+i*2)});
   step(.04);
   for(const e of en)assert(free(e.x,e.y,e.r))
  }
  assert(en.every(e=>e.x>930&&clear(e,p)&&dist(e,p)<140),'pack should follow the moving player around cover');
  for(const type of ['melee','archer','boss']){
   reset();spawn(type,false,true);
   const e=en[0];Object.assign(e,{x:R-(type==='archer'?225:e.r+p.r),y:R,dir:0,cd:0,special:1000});
   p.inv=0;step(.01);
   assert(e.motion?.pending);assert.equal(p.hp,p.max);assert.equal(shots.length,0);
   const {at,start,end}=e.motion;
   assert(attackPose(e,start+(at-start)*.55).load>.25);
   assert(attackPose(e,at).drive>.95);assert.equal(attackPose(e,end),resting);
   while(elapsed+.02<at)step(.02);
   assert.equal(p.hp,p.max);assert.equal(shots.length,0);
   step(.03);
   if(type==='archer'){
    assert.equal(shots.length,1);obs=[wall(868,840,44,300)];
    for(let i=0;i<36;i++)step(.04);
    assert.equal(shots.length,0);assert.equal(p.hp,p.max)
   }else assert(p.hp<p.max)
  }
  reset();spawn('melee',false,true);p.inv=0;
  Object.assign(en[0],{x:R-33,y:R,cd:0});step(.01);p.y+=130;
  for(let i=0;i<6;i++)step(.04);assert.equal(p.hp,p.max);
  reset();spawn('priest',true,true);
  Object.assign(en[0],{x:R-200,y:R,cd:0});
  run.wave.reserve=0;run.wave.arrived=true;
  for(let i=0;i<80;i++)step(.04);
  assert(dist(en[0],p)<=86,'A lone priest must close in');
  const priest=en[0];priest.hp-=115;priest.cd=0;
  step(.04);assert.equal(priest.motion.kind,'heal');
  assert.equal(priest.prayer,priest);
  for(let i=0;i<17;i++)step(.04);
  assert(priest.mended>0);
  console.log(innerWidth,innerHeight,passes,'routes, connected walls, U turns, cover, contact and dodge passed')
 }
 eval(src+'\n('+verify.toString()+')()')
}
