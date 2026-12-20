const assert=require('node:assert/strict');
const html=require('node:fs').readFileSync(require('node:path').join(__dirname,'../index.html'),'utf8');
const src=html.split('<script>')[1].split('</script>')[0];
const elements={},events={},noop=()=>{},innerWidth=390,innerHeight=844,devicePixelRatio=2;
const addEventListener=noop,requestAnimationFrame=noop,Image=class{};
const document={addEventListener:noop,getElementById:id=>elements[id]??={
 style:{setProperty:noop},classList:{add:noop,remove:noop,toggle:noop},
 getContext:()=>({}),innerHTML:'',querySelector:()=>null,addEventListener:(k,f)=>events[id+k]=f
}};
const window={AudioContext:class{
 currentTime=0;destination={};
 resume(){}
 createBufferSource(){return {connect:noop,disconnect:noop,start:noop,stop:noop,playbackRate:{}}}
 createGain(){return {connect:noop,disconnect:noop,gain:{setTargetAtTime:noop}}}
 decodeAudioData(bytes,ok){assert(bytes.byteLength>100000);ok({})}
}};
function test(){
 const click=dataset=>events.overlayclick({target:{closest:()=>({dataset})}});
 {
  stage={render:noop};
  start('warrior');assert.equal(theme,'field');assert(track.src.loop);
  pause();assert.equal(theme,'');click({audio:'music'});pause();assert.equal(theme,'');
  pause();click({audio:'music'});click({audio:'effects'});pause();assert.equal(theme,'field');
  sound('hit');assert.equal(voices.size,0);
  pause();click({audio:'effects'});pause();sound('hit');assert.equal(voices.size,1);
  obs=[];en=[];elapsed=295;beginWave(FINAL_WAVE);elapsed=300;advanceWave();step(.02);
  const boss=en.find(e=>e.type==='boss');assert(boss);
  hurt(17);hurt(99);assert.equal(run.taken,17);assert.equal(p.hp,143);
  hit({hp:5,w:44},100);assert.equal(run.dealt,0);
  const initial=boss.hp;hit(boss,1e6);step(.02);
  assert.equal(run.dealt,initial);assert.equal(run.bestCombo,1);assert.equal(kills,1);
  assert.equal(mode,'play');assert(run.kingSlain);
  for(const e of en.filter(e=>e.captain))hit(e,1e6);
  step(.02);assert.equal(mode,'victory');assert.equal(theme,'victory');assert(!track.src.loop);
  assert.match(elements.overlay.innerHTML,/胜利/);assert.match(elements.overlay.innerHTML,/05:00/);
  const state=run;click({endless:'1'});assert.equal(run,state);assert(run.endless);assert.equal(theme,'field');
  assert.equal(mode,'upgrade');chooseUpgrade(0);assert.equal(run.relics.bane,1);assert.equal(mode,'play');
  elapsed+=16;p.inv=0;hurt(500,'熔岩石王');assert.equal(run.taken,160);
  assert.equal(theme,'defeat');assert.equal(mode,'end');assert.match(elements.overlay.innerHTML,/无限远征/);
  click({role:'warrior'});assert.equal(theme,'field');assert.equal(run.dealt+run.taken+kills,0);
  hurt(300,'哥布林弓箭手');assert.match(elements.overlay.innerHTML,/哥布林弓箭手/);
  assert.match(elements.overlay.innerHTML,/失败/);click({menu:'1'});assert.equal(theme,'');assert.equal(mode,'menu')
 }
 console.log('Victory, endless, defeat, replay, capped stats and audio routing passed')
}
eval(src+'\n('+test.toString()+')()')
