// Fixed combat workload. Reports CPU time and submitted geometry, not device FPS.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const html=fs.readFileSync(process.argv[2]||path.join(__dirname,'../index.html'),'utf8');
const src=html.split('<script>')[1].split('</script>')[0];
const workload=process.argv[3]||'crowd',desktop=process.argv[4]==='desktop';
const size={normal:12,crowd:100,skills:80}[workload];
assert(size,'Expected normal, crowd or skills');
const elements={},noop=()=>{},innerWidth=desktop?1280:390,innerHeight=desktop?720:844,devicePixelRatio=desktop?1:3;
const window={PointerEvent:class{}},addEventListener=noop,requestAnimationFrame=noop,Image=class{};
let triangles=0,submitted=0,verts=0,draws=0,seed=57,arrays=[],vao;
const Math=Object.create(global.Math);
Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
const context=new Proxy({
 createLinearGradient:()=>({addColorStop:noop}),createRadialGradient:()=>({addColorStop:noop}),
 createVertexArray:()=>({}),bindVertexArray(v){vao=v},
 ARRAY_BUFFER:1,ELEMENT_ARRAY_BUFFER:2,DYNAMIC_DRAW:3,STATIC_DRAW:4,
 bufferData(kind,data,usage){if(usage===3)submitted+=data.byteLength||0;else if(kind===2)vao.unique=new Set(data).size},
 bufferSubData(kind,offset,data,start,length){submitted+=length*4},
 drawArraysInstanced(mode,start,n,count){triangles+=n*count/3;verts+=n*count;draws++},
 drawElementsInstanced(mode,n,type,offset,count){triangles+=n*count/3;verts+=vao.unique*count;draws++},
 getShaderParameter:()=>true,getProgramParameter:()=>true,
 get drawingBufferWidth(){return elements.scene.width},get drawingBufferHeight(){return elements.scene.height}
},{get:(t,k)=>k in t?t[k]:noop});
function element(){return {style:{setProperty:noop},classList:{add:noop,remove:noop,toggle:noop},addEventListener:noop,
 getContext(k){if(k==='webgl2')elements.scene=this;return context}}}
const document={createElement:element,addEventListener:noop,getElementById:k=>elements[k]??=element()};
function test(){
 CONFIG.feedback.sound=0;start('warrior');autoStorm=false;
 en=[];obs=obs.filter(o=>o.stone);p.inv=100;p.atk=100;p.cd=100;
 const width=workload==='normal'?4:10;
 for(let j=0;j<size;j++){
  spawn(j%9===0?'caster':j%5===0?'archer':'melee');
  const e=en.at(-1);Object.assign(e,{x:p.x+(j%width-(width-1)/2)*63,y:p.y+(Math.floor(j/width)-(size/width-1)/2)*80,cd:100});
  if(workload==='skills')Object.assign(e,{hp:1e5,max:1e5,cd:j/50})
 }
 assert.equal(en.length,size);
 if(workload==='skills'){
  Object.assign(run.skills,{back:4,shock:4,follow:4,storm:4});
  p.atk=p.cd=0;
 }
 const logic=[],render=[];
 let trianglesSum=0,vertsSum=0;
 for(let i=0;i<240;i++){
  triangles=submitted=verts=draws=0;
  let t=performance.now();
  if(workload==='skills'){
   if(i===80)skill();
   if(i%24===0){
    sendSwords(runStats(),i/20,skillValues('follow'));
    killShock(en[i%size]);
   }
  }
  step(1/60);const dt=performance.now()-t;
  t=performance.now();draw();const rt=performance.now()-t;
  if(i>=60){logic.push(dt);render.push(rt);trianglesSum+=triangles;vertsSum+=verts}
 }
 assert(stage&&mode==='play'&&triangles>0);
 const stats=a=>{a.sort((x,y)=>x-y);return [a[90],a[171]].map(v=>+v.toFixed(3))};
 console.log({workload,innerWidth,version:html.match(/V0\.\d+/)[0],enemies:en.length,logic_ms_median_p95:stats(logic),draw_ms_median_p95:stats(render),triangles,uniqueVerticesAcrossDraws:verts,draws,submitted,
  avgTriangles:Math.round(trianglesSum/logic.length),avgVertices:Math.round(vertsSum/logic.length),
  damage:run.dealt.toFixed(2),checksum:en.reduce((s,e)=>s+e.x+e.y,0).toFixed(4)})
}
eval(src+'\n('+test.toString()+')()')
