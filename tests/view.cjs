// node tests/view.cjs — verify zoom, spawn stability, and map edges without a GPU.
const assert=require('node:assert/strict');
const html=require('node:fs').readFileSync(require('node:path').join(__dirname,'../index.html'),'utf8');
const src=html.split('<script>')[1].split('</script>')[0];
const settings=new Map();
for(const [width,height] of [[390,844],[1280,720],[844,390],[1024,1024]]){
 for(const gpu of [true,false]){
  settings.clear();
  checkLayout(width,height,gpu,'standard');
  checkLayout(width,height,gpu,'panorama')
 }
}
function checkLayout(innerWidth,innerHeight,gpu,expected){
 const elements={},events={},noop=()=>{},devicePixelRatio=2;
 const window={},addEventListener=noop,requestAnimationFrame=noop,Image=class{};
 const localStorage={getItem:k=>settings.get(k)??null,setItem:(k,v)=>settings.set(k,v)};
 const document={addEventListener:noop,getElementById:id=>elements[id]??={
  style:{setProperty:noop},classList:{add:noop,remove:noop,toggle:noop},
  getContext:()=>({}),innerHTML:'',addEventListener:(type,f)=>events[id+type]=f
 }};
 function test(){
  draw=noop;
  stage=gpu?{render:noop}:null;resize();start('warrior');pause();
  assert.equal(lens,expected);
  const zoom=id=>events.overlayclick({target:{closest:()=>({dataset:{zoom:id}})}});
  let previous=0,positions;
  for(const id of ['detail','standard','wide','panorama']){
   zoom(id);assert.equal(mode,'pause');assert.equal(lens,id);
   assert(viewW>previous);previous=viewW;
   assert(Math.abs(viewW/baseViewW-distances[id])<1e-6);
   assert(Math.abs(viewH/baseViewH-distances[id])<1e-6);
   const oldRandom=Math.random;let seed=97;
   Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
   en=[];for(let i=0;i<32;i++)spawn('melee');
   Math.random=oldRandom;
   const list=en.map(e=>[e.x,e.y]);assert(list.length>20);
   if(positions)assert.deepEqual(list,positions);
   positions=list;
   for(const [x,y] of [[R,18],[18,R],[W-18,R],[R,H-18],[R,R]]){
    p.x=x;p.y=y;updateCamera(.04);
    for(const v of [(x-cam.x)/viewW,(y-cam.y)/viewH])assert(v>.159&&v<.841)
   }
   resetCamera()
  }
  zoom('invalid');assert.equal(lens,'panorama');assert.equal(elapsed,0)
 }
 eval(src+'\n('+test.toString()+')()')
}
console.log('Camera tests passed');
