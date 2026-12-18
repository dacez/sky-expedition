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
 const methods={createLinearGradient:gradient,createRadialGradient:gradient,
  drawImage(image){if(image.isScene)calls.push('scene')},
  fill(){if(this.fillStyle==='#0076da')calls.push('steel')}};
 const proxy=o=>new Proxy(o,{get:(obj,k)=>k in obj?obj[k]:noop});
 function element(id){
  const el={style:{setProperty:noop},classList:{add:noop,remove:noop,toggle:noop},innerHTML:'',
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
  start('warrior');obs=[];beginWave(4);en=[];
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
  console.log(innerWidth,innerHeight,'3D','passed')
 }
 eval(src+'\n('+test.toString()+')()');
}
