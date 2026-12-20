// Exercise both standards without relying on browser-generated secondary clicks.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const src=fs.readFileSync(process.argv[2]||path.join(__dirname,'../index.html'),'utf8').split('<script>')[1].split('</script>')[0];
for(const pointer of [true,false])testInputs(pointer);
function testInputs(pointer){
 const events={},elements={},noop=()=>{},window=pointer?{PointerEvent:class{}}:{};
 const innerWidth=390,innerHeight=844,devicePixelRatio=3,requestAnimationFrame=noop,Image=class{};
 const setTimeout=f=>{events.timer=f;return 1},clearTimeout=noop;
 const addEventListener=(name,fn)=>events[name]=fn;
 function el(id){return {dataset:{},setAttribute:noop,style:{setProperty:noop},classList:{add:noop,remove:noop,toggle:noop},focus:noop,getContext:()=>null,
  addEventListener:(name,fn)=>events[id+name]=fn,closest:()=>null,appendChild:noop,remove:noop,
  querySelector:el,querySelectorAll:()=>[el('one'),el('two'),el('three')],
  getBoundingClientRect:()=>({left:0,top:0,width:innerWidth,height:innerHeight})}}
 const document={createElement:el,addEventListener,getElementById:id=>elements[id]??=el(id)};
 const send=(surface,kind,id,x=60,y=530,cardIndex)=>{
  const target=cardIndex==null?elements[surface]:{closest:()=>({dataset:{upgrade:String(cardIndex)}})};
  const pt={identifier:id,pointerId:id,pointerType:'touch',isPrimary:id===1,clientX:x,clientY:y,target,button:0};
  const event={...pt,changedTouches:[pt],cancelable:true,preventDefault:noop};
  const name=pointer?'pointer'+kind:'touch'+({down:'start',up:'end'}[kind]||kind);
  const listener=events[(kind==='down'?surface:'')+name];
  if(listener)listener(event)
 };
 function check(){
  stage={render:noop};CONFIG.feedback.sound=0;start('warrior');en=[];obs=[];
  const begin=()=>{send('game','down',1);send('game','move',1,140);assert(joy.x>.9)};
  const level=()=>{run.xp=xpNeed();levelUp();assert.equal(mode,'upgrade')};
  const pick=()=>{send('overlay','down',2,300,430,2);send('overlay','up',2,300,430,2);assert(pendingCard)};
  const moving=()=>{const x=p.x;step(.03);assert(p.x>x,'expected immediate movement')};
  begin();moving();
  send('castMode','down',2);send('castMode','up',2);assert.equal(autoStorm,false,'secondary tap did not toggle');
  events.castModeclick({detail:1});assert.equal(autoStorm,false,'synthetic click toggled twice');
  send('skill','down',3);send('skill','up',3);assert.equal(run.skillUses,1);moving();
  send('castMode','down',2);send('castMode','up',2);assert(autoStorm);moving();
  level();assert.equal(joy.id,1);pick();assert.equal(run.picks.length,0);events.timer();assert.equal(run.picks.length,1);moving();
  level();send('game','up',1);pick();events.timer();assert.equal(joy.id,null);
  begin();moving();send('game','cancel',1);assert.equal(joy.id,null);
  // The first swipe that begins during the animation must survive overlay dismissal.
  level();pick();send('overlay','down',4,30,650);send('overlay','move',4,130,650);
  events.timer();assert.equal(joy.id,4);moving();send('game','up',4);assert.equal(joy.id,null);
  level();send('overlay','down',5,45,440,0);send('overlay','move',5,140,440);
  assert(pendingCard);events.timer();moving();send('game','up',5);
  level();send('overlay','down',6,20,450,2);send('overlay','cancel',6);assert(!pendingCard);
  pick();events.timer();assert.equal(joy.id,null);
  begin();level();pick();events.blur();assert.equal(mode,'pause');assert.equal(joy.id,null);pause();
  const held={code:'KeyD',key:'d',preventDefault:noop};
  events.keydown(held);level();events.keydown({key:'2',preventDefault:noop});events.timer();moving();events.keyup(held);
  const x=p.x;step(.02);assert.equal(p.x,x);
  monitorFrame(500);assert.equal(quality,0);const oldView=viewW;
  for(let i=0;i<65;i++)monitorFrame(36);assert.equal(quality,2);assert(Math.abs(viewW-oldView)<.001);
  for(let i=0;i<550;i++)monitorFrame(16);assert.equal(quality,0);
  console.log(pointer?'Pointer events':'Touch events','multi-touch, buff handoff, cancellation, keyboard and adaptive quality passed')
 }
 eval(src+'\n('+check.toString()+')()')
}
