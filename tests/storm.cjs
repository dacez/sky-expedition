// Run with node tests/storm.cjs. No browser or npm packages required.
const assert=require('node:assert/strict');
const html=require('node:fs').readFileSync(require('node:path').join(__dirname,'../index.html'),'utf8');
const src=html.split('<script>')[1].split('</script>')[0];
const storage=new Map();
function simulate(is3D,expected,blocked=false){
 const elements={},events={};
 const localStorage={
  getItem(key){if(blocked)throw Error('disabled');return storage.get(key)??null},
  setItem(key,value){if(blocked)throw Error('disabled');storage.set(key,value)}
 };
 const Image=class {},window={},requestAnimationFrame=()=>{},addEventListener=()=>{};
 const innerWidth=390,innerHeight=844,devicePixelRatio=2;
 const document={addEventListener,getElementById:id=>elements[id]??={
  style:{setProperty(){}},classList:{add(){},remove(){},toggle(){}},
  getContext(){return {}},innerHTML:'',querySelectorAll:()=>[],
  addEventListener(type,fn){events[id+type]=fn}
 }};
 function check(){
  CONFIG.feedback.sound=0;
  stage=is3D?{render(){}}:null;
  start('warrior');
  assert.equal(autoStorm,expected);
  assert.equal($('castLabel').textContent,expected?'自动':'手动');
  obs=[];en=[];spawn('melee');
  const target=en[0];
  Object.assign(target,{x:p.x+160,y:p.y,hp:10000,max:10000,speed:0});
  if(!expected){step(.02);assert.equal(run.skillUses,0);return}
  target.x=p.x+500;step(.02);assert.equal(run.skillUses,0);
  target.x=p.x+160;
  obs=[{x:p.x+80,y:p.y-35,w:30,h:70,stone:true,hp:Infinity}];
  step(.02);assert.equal(run.skillUses,0);
  obs=[];pause();tryAutoStorm();assert.equal(run.skillUses,0);pause();
  keys.add('s');const y=p.y;step(.02);assert(p.y>y);keys.clear();
  assert.equal(run.skillUses,1);assert(target.hp<10000);
  assert(fx.some(f=>f.spark),'actual contact should make sparks');
  const s=p.storm;
  const m=[1,0,0,2,0,1,0,-7,0,0,1,1];
  for(const angle of [40,65,82]){
   pitch=Math.sin(angle*Math.PI/180);
   for(const dir of [0,1,2,3,4,5]){
    const cue=bladeCue(s,p.x,p.y,1,dir,m);
    assert(Math.abs(cue.reach*Math.cos(cue.a)-(23*Math.sin(dir)+82*Math.cos(dir)))<1e-6);
    assert(Math.abs(cue.reach*Math.sin(cue.a)-(82*Math.sin(dir)-23*Math.cos(dir)))<1e-6);
    assert(Number.isFinite(cue.lift))
   }
  }
  const cd=p.cd;
  events.castModeclick();assert(p.storm);assert.equal(p.cd,cd);
  skill();assert.equal(run.skillUses,1);
  updateStorm(3);assert.equal(s.ticks,8);assert.equal(p.storm,null);p.cd=.04;events.castModeclick();step(.02);
  assert.equal(run.skillUses,1);step(.03);assert.equal(run.skillUses,2);
  pause();
  events.overlayclick({target:{closest:()=>({dataset:{cast:'manual'}})}});
  assert.equal(autoStorm,false);pause();start('warrior');assert.equal(autoStorm,false);
  events.skillclick();assert.equal(run.skillUses,1);
 }
 eval(src+'\n('+check.toString()+')()');
}
for(const mode of [true,false]){
 storage.clear();
 simulate(mode,true);
 simulate(mode,false); // explicit manual preference survived reload
 simulate(mode,true,true); // blocked storage
 storage.set('sky-auto-storm','1');
 simulate(mode,true);
}
console.log('Storm controls passed');
