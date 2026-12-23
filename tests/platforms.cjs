// Exercise the exact game script in both input layouts. The proxies record draw
// order. tests/visual.html exercises real WebGL and canvas compositing separately.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const html=fs.readFileSync(path.join(__dirname,'../index.html'),'utf8');
const src=html.split('<script>')[1].split('</script>')[0];
for(const touch of [false,true])check(touch);
function check(touch){
 const events={},elements={},noop=()=>{},calls=[];
 const setTimeout=fn=>{events.timer=fn;return 1},clearTimeout=noop;
 const innerWidth=touch?390:1280,innerHeight=touch?844:720,devicePixelRatio=touch?2:1;
 const window={PointerEvent:class{},location:{search:'?v=test'}};
 const addEventListener=(k,f)=>events[k]=f,requestAnimationFrame=noop;
 const Image=class{constructor(){this.complete=true;this.width=this.height=this.naturalWidth=400}};
 const gradient=()=>({addColorStop:noop});
 const methods={measureText(text){return {width:16*text.length}},createLinearGradient:gradient,createRadialGradient:gradient,
  drawImage(image){if(image.isScene)calls.push('scene')},
  fill(){if(this.fillStyle==='#0076da')calls.push('steel')}};
 const proxy=o=>new Proxy(o,{get:(obj,k)=>k in obj?obj[k]:noop});
 function element(id){
  const el={dataset:{},setAttribute:noop,style:{setProperty:noop},classList:{add:noop,remove:noop,toggle:noop},innerHTML:'',
   getBoundingClientRect:()=>({left:0,top:0,width:innerWidth,height:innerHeight}),
   remove:noop,appendChild:noop,querySelector:key=>element(key),querySelectorAll:()=>[element('a'),element('b'),element('c')],
   addEventListener:(k,f)=>events[id+k]=f,getContext(type){
    if(type==='2d')return proxy({...methods});
    assert.equal(type,'webgl2');
    el.isScene=true;
    return proxy({getShaderParameter:()=>true,getProgramParameter:()=>true,
     get drawingBufferWidth(){return el.width},get drawingBufferHeight(){return el.height}})
   }};
  return el
 }
 const document={title:html.match(/<title>(.*?)<\/title>/)[1],createElement:element,addEventListener:noop,
  getElementById:id=>elements[id]??=element(id)};
 function test(){
  assert.equal(!!stage,true);
  assert($('buildStamp').textContent.includes('3D'));
  CONFIG.feedback.sound=0;
  events.overlayclick({target:{closest:()=>({dataset:{role:'warrior'}})}});
  en=[];obs=[];autoStorm=false;
  const press={code:'Space',key:' ',preventDefault:noop};
  if(touch)events.skillpointerdown(press);else events.keydown(press);
  assert(p.storm);
  const oldGust=gust,oldDanger=danger;
  gust=(...args)=>{calls.push('wake');oldGust(...args)};
  danger=()=>{calls.push('danger');oldDanger()};
  for(const age of [.15,.44,.77,1.45,1.92]){
   p.storm.elapsed=age;calls.length=0;draw();
   assert.equal(!!stage,true);
   assert.equal(calls.filter(c=>c==='steel').length,3);
   assert(calls.includes('wake')&&calls.lastIndexOf('wake')<calls.indexOf('steel'));
   assert(calls.indexOf('scene')>=0&&calls.indexOf('scene')<calls.indexOf('steel'));
   assert(calls.indexOf('danger')>calls.lastIndexOf('steel'));
  }
  updateStorm(.1);calls.length=0;draw();assert(!calls.includes('steel'));
  for(let i=0;i<3;i++){
   const old=run.picks.length;
   run.xp=xpNeed();levelUp();assert.equal(mode,'upgrade');
   const panel=$('overlay').innerHTML;
   assert(panel.includes('3 选 1')&&panel.includes('只选一项'));
   assert.doesNotMatch(panel,/选这个|class="take"/);
   assert.equal((panel.match(/<button type="button" class="boon /g)||[]).length,3);
   for(const n of [1,2,3])assert(panel.includes('aria-keyshortcuts="'+n+'"'));
   const chosen=options[i].n;
   const pick=()=>touch?events.overlayclick({target:{closest:()=>({dataset:{upgrade:String(i)}})}}):
      events.keydown({key:String(1+i),code:'Digit'+(1+i),preventDefault:noop});
   pick();pick();selectCard((i+1)%3);
   assert.equal(pendingCard.i,i);assert.equal(mode,'upgrade');assert.equal(run.picks.length,old);
   assert.equal((panel.match(/class="sigil"/g)||[]).length,3);
   const done=events.timer;
   if(i===0)events.blur();
   else if(i===1)pendingCard.done();
   else done();
   done();assert.equal(run.picks.length,old+1);
   if(i===0){assert.equal(mode,'pause');pause()}
   assert.equal(run.picks.at(-1),chosen);assert.equal(mode,'play');
   assert($('picked').textContent.includes(chosen));
  }
  run.xp=xpNeed()+200;levelUp();const before=run.picks.length;
  selectCard(2);const end=events.timer;end();
  assert.equal(mode,'upgrade');selectCard(0);end();
  assert.equal(run.picks.length,before+1);assert.equal(pendingCard.i,0);
  events.timer();assert.equal(run.picks.length,before+2);
  previewCards();assert.equal(mode,'upgrade');assert(run.preview);
  assert.deepEqual(options.map(o=>o.k),['back','cooldown','storm']);
  selectCard(2);events.timer();assert.equal(mode,'cardPreview');assert.equal(run.skills.storm,2);
  events.overlayclick({target:{closest:()=>({dataset:{demo:'1'}})}});
  assert.equal(mode,'upgrade');assert.equal(run.skills.storm,1);
  selectCard(0);events.timer();assert.equal(run.skills.back,1);
  events.overlayclick({target:{closest:()=>({dataset:{role:'warrior'}})}});
  assert.equal(mode,'play');assert.equal(run.skills.back,0);assert.equal(run.level,1);
  // A paused scene should draw once, update on resize and resume normally.
  pause();loop(last+16);calls.length=0;
  for(let i=0;i<6;i++)loop(last+16);
  assert(!calls.includes('scene'));
  resize();loop(last+16);assert.equal(calls.filter(k=>k==='scene').length,1);
  calls.length=0;pause();loop(last+16);assert(calls.includes('scene'));
  // Padded wall buckets match a full scan, even across cell boundaries.
  for(const radius of [3,17,48,65])for(let x=-10;x<W;x+=37)for(let y=0;y<H;y+=43){
   assert.equal(blockAt(x,y,radius),obs.find(o=>blocks(x,y,radius,o)))
  }
  const box={x:159,y:152,w:44,h:44,hp:1};
  obs=[box];assert.equal(blockAt(206,160,4),box);
  box.hp=0;assert.equal(blockAt(206,160,4),undefined);
  obs=[{...box,hp:1}];assert.equal(blockAt(206,160,4),obs[0]);
  // Four simultaneous casts must retain distinct plaques, even if the
  // underlying actors occupy the exact same map position.
  start('warrior');obs=[];beginWave(3);en=[];
  assert(formation(commanders,true));run.wave.arrived=true;
  for(const a of en)Object.assign(a,{x:p.x+65,y:p.y,castingUntil:elapsed+1});
  const marks=chiefLayout();
  assert.equal(marks.length,4);
  for(const a of marks){
   assert(a.action&&a.x>=a.w/2&&a.x<=innerWidth-a.w/2&&a.y>=a.h&&a.y<=innerHeight);
   for(const b of marks)if(a!==b)assert(Math.abs(a.x-b.x)>=(a.w+b.w)/2||a.y<=b.y-b.h||b.y<=a.y-a.h)
  }
  const snapshot=JSON.stringify(en);
  draw();assert(stage);assert.equal(JSON.stringify(en),snapshot);
  assert(troopScale(en[0])>troopScale({type:'archer'})*1.4);
  assert.equal(troopScale({type:'boss'}),1);
  checkDesert();
  for(const hero of ['warrior','mage']){
   snow=true;desert=false;start(hero);assert.equal(run.level,1);assert.equal(region(),'极寒雪原');
   keys.clear();joy.x=joy.y=0;autoStorm=false;p.atk=100;
   // A damaged turtle retracts, locks its lane, then rolls exactly once.
   const turtle=en[0];obs=[];turtle.x=R-130;turtle.y=R;
   assert(en.every(e=>e.type==='melee'));
   hit(turtle,turtle.hp*.7);const low=turtle.hp;assert(turtle.shell);
   hit(turtle,10);assert(Math.abs(turtle.hp-low+.3)<1e-6);
   elapsed+=1.99;snowAI(turtle,.02,130);assert.equal(turtle.x,R-130);drawScene();
   p.y+=110;const life=p.hp;
   for(let i=0;i<32;i++){elapsed+=.02;snowAI(turtle,.02,dist(turtle,p))}
   assert(!turtle.shell&&turtle.x>R);assert.equal(p.hp,life);
   hit(turtle,1e9);assert(!('posts' in run.wave));
   function clearStage(i){
    let batches=0;
    const stageWave=run.wave,plan=stageWave.plan;
    assert.equal(stageWave.total,72*i);
    assert.equal(plan.group,[14,20,32][i-1]);
    assert.deepEqual(plan.chiefs,companies.slice(0,i));
    assert.deepEqual(plan.troops,companies.slice(0,i));
    while(!stageWave.arrived){
     const enemy=en.find(e=>e.hp>0);assert(enemy);
     hit(enemy,1e10,false,false);advanceWave();
     assert.equal(stageWave.arrived,stageWave.total-stageWave.reserve-en.filter(e=>!e.captain).length>=24*i)
    }
    assert.equal(stageWave.alive.size,i);
    while(run.wave.number===i){
     assert(++batches<120);assert(!en.some(e=>e.type==='priest'));
     for(const e of en)hit(e,1e10,false,false);
     advanceWave()
    }
   }
   clearStage(1);
   const fox=en.find(a=>a.type==='archer');p.x=p.y=R;fox.x=R-180;fox.y=R;
   snowAI(fox,.02,180);assert.equal(run.wave.traps.length,1);drawScene();
   const trap=run.wave.traps[0];
   assert.equal(iceMoves.archer,'');assert(!iceCaption(run.wave).includes('夹'));
   elapsed+=.36;
   const mid=flyingTrap(trap);assert(Math.abs(mid.x-(R-90))<.01&&mid.h>60);
   drawScene();elapsed+=.37;assert(elapsed>trap.landAt);drawScene();
   elapsed+=.44;iceClock(run.wave,.02);assert.equal(p.hp,life);
   elapsed+=.03;p.y+=99;iceClock(run.wave,.02);assert.equal(p.hp,life);
   p.y=R;iceClock(run.wave,.02);assert(p.slowUntil>elapsed&&p.hp<life);
   assert.equal(run.wave.traps.length,0);assert.equal(fox.x,R-180);
   clearStage(2);
   const bear=en.find(a=>a.type==='caster');bear.x=R-220;bear.y=R;bear.dir=0;p.inv=0;
   snowAI(bear,.02,220);assert(bear.throwAt);assert.equal(bear.lane.r,44);drawScene();
   elapsed+=.66;snowAI(bear,.02,220);assert(bear.chase>elapsed);drawScene();
   assert.equal(run.wave.snowballs.length,1);
   elapsed+=.93;iceClock(run.wave,.02);assert(stunned());drawScene();
   snowAI(bear,.04,220);assert(bear.x>R-215);
   bear.x=R-65;bear.cd=0;snowAI(bear,.02,65);assert(bear.iceCast);
   const preSwipe=p.hp;elapsed+=.86;snowAI(bear,.02,65);assert(p.hp<preSwipe);
   clearStage(3);
   const w=run.wave,b=w.drake;
   assert(b&&b.airborne&&w.alive.size===3&&en.length===40);
   assert.equal(kingArmor(),45);assert.equal(kingBonus(),60);
   assert.deepEqual([...w.alive],companies);
   assert(companies.every(t=>en.some(e=>!e.captain&&e.type===t)));
   const first=en.find(e=>e.captain);hit(first,1e8);
   elapsed+=3.01;advanceWave();assert.equal(en.length,45);
   elapsed+=2.1;advanceWave();assert.equal(w.alive.size,2);
   for(const e of en)if(e!==b)hit(e,1e9,false,false);
   advanceWave();assert.deepEqual(en,[b]);assert.equal(kingArmor(),0);
   p.x=p.y=R;p.inv=p.shield=0;p.hp=p.max;p.thawUntil=0;
   const hp=b.hp;hit(b,1e9);assert.equal(b.hp,hp);
   assert(!closestEnemy(9999)&&!targets(9999).length&&!stormTarget(b,9999));
   const bx=b.x,by=b.y;b.x=p.x+70;b.y=p.y;
   autoStorm=true;tryAutoStorm();assert(!p.sky&&!p.storm);autoStorm=false;
   shockArea(p,140,999);assert.equal(b.hp,hp);b.x=bx;b.y=by;
   function fly(t){elapsed+=t;iceClock(w,t);iceFlight(b,t)}
   fly(.88);fly(.56);assert.equal(w.snowballs.length,34);
   assert(w.snowballs.some(a=>dist(a,p)<1));
   assert(Math.abs(w.eye.at-elapsed-2.2)<1e-8);
   for(const mark of w.snowballs){
    assert(mark.dragon&&mark.at===w.snowballs[0].at);
    assert(w.snowballs.every(o=>mark===o||dist(o,mark)>=mark.r+o.r+63.99))
   }
   drawScene();p.x+=108;fly(1.25);assert(b.phase==='hover'&&!stunned());fly(.96);assert(!stunned()&&b.phase==='dive');
   const f=b.flight;
   assert.equal(w.snowballs.length,0);assert(dist(b,f.from)>1&&b.high<f.alt);
   assert(f.at-elapsed<.5);drawScene();
   const d=dist(f.to,b);fly(.04);assert(dist(f.to,b)<d);
   p.x+=82;fly(.43);assert(!b.airborne&&b.rest>elapsed);assert.equal(p.hp,p.max);
   drawScene();const old=b.hp;hit(b,100);assert.equal(old-b.hp,150);
   fly(5.51);assert(b.airborne);fly(.88);fly(.56);
   assert.equal(w.snowballs.length,34);fly(1.25);assert(b.phase==='hover'&&!stunned());fly(.96);assert(stunned());fly(.47);
   assert.equal(p.hp,p.max-kingDamage(b));fly(.3);assert(dist(b,p)>85);
   // A defeated dragon stops reinforcements, but surviving guards still count.
   assert(formation(['melee'],true));hit(b,1e20);orbs=[];run.xp=0;step(.03);assert.equal(mode,'play');
   elapsed+=7;advanceWave();assert.equal(en.length,1);
   hit(en[0],1e20);step(.03);assert.equal(mode,'victory');continueEndless();chooseUpgrade(0);
   assert.equal(run.wave.number,5);assert.equal(run.wave.alive.size,3);
   beginWave(8);assert(run.wave.drake&&run.wave.alive.size===3&&en.length===40);
   assert(!en.some(e=>e.type==='priest'));console.log(hero,'ok')
  }
  for(const hero of ['warrior','mage']){
   snow=true;bog=desert=false;start(hero);beginWave(4);run.wave.drake.airborne=false;
   for(const a of en)if(a.captain||a.type==='boss')hit(a,1e10,false,false);
   step(.02);assert.equal(mode,'victory');assert($('overlay').innerHTML.includes('幽暗沼泽'));
   run.level=19;run.relics.bane=2;
   events.overlayclick({target:{closest:()=>({dataset:{nextland:'3'}})}});
   assert(bog&&!desert&&!snow);assert.equal(region(),'幽暗沼泽');assert.equal(p.role,hero);
   assert.equal(run.level,1);assert.equal(run.relics.bane,0);assert.equal(run.wave.number,1);
   assert.equal(bossName(),'九头蛇');assert.equal(run.wave.fruit.length,1);
   for(let n=1;n<=3;n++){
    beginWave(n);const w=run.wave;
    assert.equal(w.total,n*72);assert.equal(w.plan.troops.length,Math.min(4,n+1));
    assert.equal(w.stats.hp,2*1.3**(n-1));assert.equal(w.stats.damage,2*1.15**(n-1));
    assert(w.plan.troops.every(t=>en.some(e=>e.type===t)));
    for(let j=0;j<n*24;j++){
     assert(!w.arrived);hit(en[0],1e10,false,false);advanceWave()
    }
    assert.equal(w.alive.size,[1,2,4][n-1]);hud();drawScene()
   }
   start(hero);autoStorm=false;
   const w=run.wave,f=w.fruit[0],frog=en.find(e=>e.type==='melee'),fly=en.find(e=>e.type==='archer');
   assert.equal(bogPace(w.mud[0]),.8);
   Object.assign(frog,{x:R-104,y:R});Object.assign(f,{x:R+105,y:R});
   claimFruit(frog,f);elapsed+=.46;marshClock(w,.02);
   assert.equal(w.fruit.length,0);assert(!frog.meal);assert.equal(p.dryUntil,elapsed+5);
   Object.assign(p,{x:w.mud[0].x,y:w.mud[0].y});assert.equal(bogPace(p),1);elapsed+=5.01;assert.equal(bogPace(p),.8);
   ripen(w);const fruit=w.fruit[0];claimFruit(fly,fruit);fruit.held=true;hit(fly,1e6);
   assert(!fruit.owner&&!fruit.held);assert.equal(fruit.x,fly.x);
   takeFruit(fruit,frog);assert(shots.some(a=>a.venom));elapsed+=.2;
   const old=frog.hp;hit(frog,10);assert.equal(frog.hp,old-15);
   beginWave(3);const queen=run.wave.plan.chiefs;assert(queen.includes('archer'));
   assert(formation(queen,true));const insect=run.wave.roster.archer;
   const egg=run.wave.fruit[0];Object.assign(insect,{x:egg.x,y:egg.y});claimFruit(insect,egg);
   feedTick(insect,egg,.01);elapsed+=2.98;feedTick(insect,egg,.01);assert(egg.held);
   elapsed+=.04;feedTick(insect,egg,.01);assert.equal(en.filter(a=>a.young).length,2);
   ripen(run.wave);takeFruit(run.wave.fruit[0],run.wave.roster.priest);
   assert(run.wave.hazards.filter(z=>z.kind==='cap').length<=9);
   start(hero);beginWave(4);const h=run.wave.snake;
   assert(h&&h.heads.length===3&&en.length===39);assert.equal(run.wave.alive.size,0);
   const [b,left,right]=h.heads;assert.equal(b.hp,CONFIG.boss.hp*run.wave.stats.hp);
   const oldHP=b.hp;
   slash(0,300,Math.PI,100,300,1,false);assert.equal(right.hp,oldHP-100);
   const roll=Math.random;Math.random=()=>.999;
   shockArea(p,300,100);Math.random=roll;assert.equal(left.hp,oldHP-200);
   p.hp=p.max=1e6;p.atk=100;autoStorm=false;
   const tick=t=>{for(let i=0;i<Math.round(t/.02);i++)step(.02,false);hud();drawScene()};
   tick(1);assert.equal(h.part,1);
   tick(3);assert(h.eater&&h.rest>elapsed&&h.part===3);const hp=b.hp;hit(h.eater,10);assert.equal(right.hp,hp-15);
   tick(5.6);assert.equal(h.index,1);assert(run.wave.hazards.some(z=>z.kind==='venom'));
   tick(6);assert.equal(h.index,2);assert(h.pull);
   assert.equal(run.wave.alive.size,0);assert(!en.some(a=>a.captain));
   const k=kills;hit(right,1e10);hit(b,1e10);assert.equal(kills,k+1);assert.equal(run.kings,1);
   step(.02);assert.equal(mode,'victory');assert(!$('overlay').innerHTML.includes('data-nextland'));
   continueEndless();chooseUpgrade(0);assert.equal(run.wave.number,5);assert.equal(run.wave.alive.size,4);
   beginWave(8);assert(run.wave.snake&&!run.wave.alive.size);
   console.log(innerWidth,hero,'marsh fruit, lords, hydra, reset and endless passed')
  }
  console.log(innerWidth,innerHeight,'3D','passed')
 }
 function checkDesert(){
  function close(a,b){assert(Math.abs(a-b)<1e-8*Math.max(1,b),a+' vs '+b)}
  function setup(role,n=4){
   desert=true;start(role);run.endless=n>4;beginWave(n)
   const b=run.wave.bull
   assert(b&&b.type==='boss'&&!b.revivalSpent)
   b.x=R;b.y=R;b.dir=0;p.x=R+50;p.y=R
   p.max=p.hp=1e6;autoStorm=false;p.atk=20;
   return b
  }
  for(const hero of ['warrior','mage']){
   // Switching regions via the victory screen must discard the entire build.
   desert=false;start(hero);run.level=18;run.xp=2;run.relics.bane=3;run.skills.storm=4;
   beginWave(4);
   for(const a of en)if(a.captain||a.type==='boss')hit(a,1e10,false,false);
   step(.02);assert.equal(mode,'victory');
   events.overlayclick({target:{closest:()=>({dataset:{nextland:'1'}})}});
   assert(desert);assert.equal(p.role,hero);assert.equal(run.wave.number,1);
   assert.equal(run.level,1);assert.equal(run.xp,0);assert.equal(run.relics.bane,0);
   assert.equal(run.skills.storm,1);assert(!run.endless);
   // The new run cannot continue into endless mode yet.
   continueEndless();assert(!run.endless);

   // Test ordinary units through the same dispatcher used in combat.
   start(hero);beginWave(3);autoStorm=false;
   const soldiers=()=>{
    en=[];shots=[];zones=[];obs=[];run.wave.nextDrum=0;p.x=p.y=R;p.inv=p.shield=0;p.hp=p.max=500;
    assert(formation(['melee','archer','caster','priest']));
    for(const [i,a] of en.entries())Object.assign(a,{x:R-200,y:R+i*20,dir:0,cd:0});
    buildGrid();return en
   };
   const [bull,rider,dragon,drummer]=soldiers();
   const before=kills;
   hit(bull,1e6);assert(bull.riseAt);assert.equal(kills,before);assert.equal(orbs.length,0);
   elapsed+=1.79;returnBraves();assert.equal(bull.hp,0);drawScene();
   elapsed+=.02;returnBraves();close(bull.hp,bull.max*.3);
   hit(bull,1e6);assert.equal(kills,before+1);assert(!bull.riseAt);
   rider.y=R;sandAI(rider,.02,200,1,0);assert(rider.lance);drawScene();
   p.y+=100;elapsed+=.8;
   for(let i=0;i<20;i++)centaur(rider,.04,200);
   assert(rider.x>R);assert.equal(p.hp,500);assert(!rider.lance);assert.equal(shots.length,0);
   p.y=R;elapsed+=2;assert(aimLance(rider));elapsed+=.8;
   for(let i=0;i<22;i++){p.inv=0;centaur(rider,.04,100)}
   close(p.hp,500-rider.damage);
   obs=[{x:R+67,y:R-60,w:44,h:120,hp:1}];rider.x=R-100;rider.y=R;
   assert(aimLance(rider));elapsed+=.8;
   for(let i=0;i<18;i++)centaur(rider,.04,100);
   assert(rider.x<R+67-rider.r+.01&&rider.dazed>elapsed);
   obs=[];p.inv=0;run.wave.heading=0;
   sandAI(dragon,.02,200,1,0);assert.equal(dragon.wires.length,1);assert.equal(zones.length,0);
   const life=p.hp;p.x+=73;elapsed+=1;zap(dragon);assert.equal(p.hp,life);
   elapsed+=.1;drawScene();zap(dragon);close(p.hp,life-dragon.damage);assert(!dragon.wires);
   layFence(dragon);hit(dragon,1e6);p.inv=0;elapsed+=1.4;
   const oldHP=p.hp;step(.02);assert(!en.includes(dragon));assert.equal(p.hp,oldHP);
   // Bait a charge through a live fence. The player behind it takes no hit.
   const [,foal,lizard]=soldiers();foal.y=R;
   run.wave.heading=0;layFence(lizard);p.x=R+171;
   elapsed+=.4;assert(aimLance(foal));elapsed+=.82;
   for(let i=0;i<20&&foal.lance;i++)gallop(foal,.04);
   assert(foal.dazed>elapsed);assert(foal.x<R+73);assert.equal(p.hp,500);
   zap(lizard);assert(!lizard.wires);drawScene();
   const [ally,,,source]=soldiers();
   sandAI(source,.02,200,1,0);assert(source.beat);drawScene();
   elapsed+=.71;warDrum(source,.02,200);assert.equal(fury(ally),1.3);drawScene();
   hit(source,1e8);assert.equal(fury(ally),1);
   const [ally2,,,source2]=soldiers();
   elapsed+=2;warDrum(source2,.02,200);elapsed+=.75;warDrum(source2,.02,200);
   assert.equal(fury(ally2),1.3);elapsed+=3.61;assert.equal(fury(ally2),1);
   setup(hero);const guards=run.wave.roster;
   layFence(guards.caster);assert.equal(guards.caster.wires.length,2);
   obs=[];const lance=guards.archer;
   lance.x=R-165;lance.y=R;assert(aimLance(lance));elapsed+=1;
   for(let i=0;i<20&&lance.lance;i++)centaur(lance,.04,200);
   assert(lance.turnAt>elapsed);elapsed+=.4;centaur(lance,.04,dist(p,lance));
   assert(lance.lance.second);assert.equal(shots.length,0);
   for(const n of [4,8,12,16,20,24,28,32]){
    const e=setup(hero,n)
    close(e.max,10800*1.30**(n-1));close(e.damage,52*1.15**(n-1));
    assert(runPanel().includes('牛头人酋长'));hud()
    assert(!$('kingTitle').textContent.includes('石王'))
    const guard=run.wave.roster.melee;
    hit(guard,1e20,false,false);elapsed+=1;advanceWave();assert.equal(run.wave.alive.size,4);
    hud();assert.equal($('chiefStatus-melee').textContent,'复苏');
    elapsed+=1;advanceWave();close(guard.hp,guard.max*.30);
    hit(guard,1e20,false,false);elapsed+=6;advanceWave();assert.equal(run.wave.alive.size,3)
    for(let a of en)if(a.captain)hit(a,1e20,false,false)
    advanceWave();assert.equal(run.wave.alive.size,0)
    const k=kills,xp=orbs.reduce((s,o)=>s+o.value,0);windChief(e,'quake');elapsed+=1.05;bullBrain(e,.03);assert.equal(e.waves.length,1)
    hit(e,1e25,false,false);assert(e.riseAt&&e.hp===0&&!run.kingSlain);assert.equal(kills,k);assert.equal(run.kings,0);assert.equal(e.waves.length,0);assert(!e.cast);
    assert(!stormTarget(e,500));assert(!targets(500).includes(e))
    assert.equal(orbs.reduce((s,o)=>s+o.value,0),xp);hit(e,1e25);assert.equal(mode,'play')
    step(.04);assert(en.includes(e)&&e.hp===0);assert.equal(mode,'play');pause();assert.equal(mode,'pause');assert($('overlay').innerHTML.includes('复苏'));pause()
    elapsed=e.riseAt-.01;advanceWave();assert.equal(e.hp,0);if(n===4)drawScene()
    elapsed+=.02;advanceWave();assert(e.raging);close(e.hp,e.max*.4)
    windChief(e,'quake');assert.equal(e.cast.lanes.length,3);if(n===4)drawScene()
    elapsed+=1;bullBrain(e,.02);assert.equal(e.waves.length,1)
    moveQuakes(e,.04);if(n===4)drawScene()
    hit(e,1e25,false,false);assert(run.kingSlain);assert.equal(run.kings,1);assert.equal(kills,k+1);step(.03);
    if(n===4){assert.equal(mode,'victory');assert($('overlay').innerHTML.includes('牛头人酋长'));continueEndless()}
    assert.equal(mode,'upgrade');assert($('overlay').innerHTML.includes('酋长遗物'));assert(!$('overlay').innerHTML.includes('石王'));chooseUpgrade(2);assert.equal(run.wave.number,n+1);
   }
   const e=setup(hero);en=[e];run.wave.alive.clear();
   windChief(e,'stomp');assert.equal(e.cast.kind,'stomp');elapsed+=1.14;bullBrain(e,.03);assert(stunned());assert.equal(mode,'play')
   const hp=p.hp;hurt(20);assert.equal(hp,p.hp);const x=p.x;p.atk=0;joy.x=1;joy.y=0;skill();assert.equal(run.skillUses,0)
   for(let j=0;j<18;j++)step(.04);assert.equal(x,p.x);assert(stunned());assert.equal(run.swings,0);drawScene();
   for(let j=0;j<4;j++)step(.04);assert(!stunned()&&p.x>x)
   skill();assert.equal(run.skillUses,1);
   for(const defense of ['ultimate','tide','inv','dodge']){
    const b=setup(hero);windChief(b,'stomp');elapsed+=1.18;const h=p.hp
    if(defense==='ultimate'){skill();assert(p.storm||p.sky)}
    else if(defense==='tide')run.charges=1;else if(defense==='dodge')p.x=R+205;else p[defense]=1;
    bullBrain(b,.04);
    if(defense==='ultimate')assert(stunned()&&p.hp<h);
    else assert(!stunned()&&p.hp===h)
   }
   const b=setup(hero);p.x=R+150;windChief(b,'quake');assert.equal(b.cast.lanes.length,1);const prev=p.hp;elapsed+=1.02;bullBrain(b,.02)
   for(let i=0;i<42;i++){p.inv=0;moveQuakes(b,.04)}
   close(prev-p.hp,kingDamage(b)*.78);assert.equal(b.waves.length,0)
   const c=setup(hero);c.dir=0;windChief(c,'quake');p.y+=100;const initialHP=p.hp;elapsed+=1.02;bullBrain(c,.02)
   for(let j=0;j<45;j++)moveQuakes(c,.04);assert.equal(p.hp,initialHP)
   const o=obs.find(o=>o.kind==='cactus');c.x=o.cx-155;c.y=o.cy;assert(shockPath(c,0).length<155)
   fitting={index:5,action:'Idle',time:1.3,angle:65,heading:1.37};galleryDraw();fitting=null;
   assert(stage);console.log(innerWidth,hero,'desert reset, revival, stun, shockwaves and relics passed')
  }
 }
 const Math=Object.create(global.Math);let seed=383;
 Math.random=()=>((seed=seed*16807%2147483647)-1)/2147483646;
 eval(src+'\n'+checkDesert.toString()+'\n('+test.toString()+')()');
}
