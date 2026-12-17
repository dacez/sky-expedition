// Exercise iOS interruption states, lifecycle events and stale audio nodes.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const src=fs.readFileSync(path.join(__dirname,'../index.html'),'utf8').split('<script>')[1].split('</script>')[0];
const events={},docEvents={},elements={},noop=()=>{},innerWidth=390,innerHeight=844,devicePixelRatio=2;
const addEventListener=(n,f)=>events[n]=f,Image=class{},requestAnimationFrame=noop;
let watchdog,contexts=0,loops=0,decodes=0;
const setTimeout=f=>{watchdog=f;return 1},clearTimeout=noop;
const document={hidden:false,addEventListener:(n,f)=>docEvents[n]=f,getElementById:id=>elements[id]??={
 style:{setProperty:noop},classList:{add:noop,remove:noop,toggle:noop},getContext:()=>({}),innerHTML:'',
 querySelector:()=>null,addEventListener:(n,f)=>events[id+n]=f}};
const window={webkitAudioContext:class{
 constructor(){contexts++;this.state='running';this.currentTime=1}
 close(){this.state='closed'}
 resume(){this.state='running';this.onstatechange?.()}
 decodeAudioData(bytes,ok){decodes++;ok({})}
 createGain(){return {connect:noop,disconnect:noop,gain:{setTargetAtTime:noop}}}
 createBufferSource(){return {connect:noop,disconnect:noop,playbackRate:{},
  start(){if(this.loop)loops++},stop(){if(this.loop)loops--;this.onended?.()}}}
}};
function test(){
 stage={render:noop};start('warrior');
 const hide=()=>{document.hidden=true;docEvents.visibilitychange();events.pagehide()};
 const show=()=>{document.hidden=false;events.pageshow();docEvents.visibilitychange();events.focus()};
 assert.equal(loops,1);sound('hit');assert.equal(voices.size,1);
 const old=audio;
 old.state='interrupted';old.onstatechange();assert.equal(loops,0);assert.equal(voices.size,0);
 hide();assert.equal(mode,'pause');show();assert.equal(loops,0);
 pause();assert.equal(old.state,'closed');assert.equal(loops,1);assert.equal(contexts,2);assert.equal(decodes,1);
 sound('hit');assert.equal(voices.size,1);
 events.focus();events.pageshow();docEvents.pointerup();assert.equal(loops,1);
 audio.state='suspended';audio.onstatechange();docEvents.touchend();assert.equal(audio.state,'running');assert.equal(loops,1);
 audio.state='closed';audio.onstatechange();docEvents.click();assert.equal(contexts,3);assert.equal(loops,1);
 const frozen=audio;watchdog();assert.notEqual(audio,frozen);assert.equal(loops,1);
 audio.state='interrupted';audio.onstatechange();docEvents.pointerup();assert.equal(loops,1);
 run.xp=xpNeed();levelUp();hide();show();assert.equal(mode,'upgrade');
 docEvents.touchend();assert.equal(theme,'field');assert.equal(loops,1);chooseUpgrade(1);
 pause();toggleAudio('music');hide();show();pause();assert.equal(loops,0);
 sound('slash1');assert.equal(voices.size,1);
 pause();toggleAudio('effects');hide();show();pause();assert.equal(loops,0);
 sound('slash1');assert.equal(voices.size,0);
 pause();toggleAudio('music');pause();hide();show();pause();assert.equal(loops,1);
 sound('hit');assert.equal(voices.size,0);assert.equal(decodes,1);
 console.log('Audio interruptions, app switch, frozen clock, reactivation, mute and loop isolation passed')
}
eval(src+'\n('+test.toString()+')()')
