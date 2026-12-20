// Compare draw commands at fixed world positions as an actor approaches.
const assert=require('node:assert/strict');
const src=require('node:fs').readFileSync(require('node:path').join(__dirname,'../index.html'),'utf8');
function capture(o,distance){
 const p={x:o.x+o.w/2,y:o.y-distance},en=[{...p,r:17}];
 const calls=[],ctx={save(){},restore(){},globalAlpha:1};
 const record=name=>(...args)=>calls.push([name,ctx.globalAlpha,...args]);
 const place=record('place'),obj=record('obj'),emit=record('emit'),rod=record('rod'),ivy=record('ivy'),rune=record('rune');
 const desert=false,loft=()=>({}),point='point',cube='cube',disk='disk',block='block',rock='rock',pi=Math.PI,TAU=2*pi;
 const upload=()=>({}),norm=x=>x,cross=(a,b)=>a,primitive=()=>({}),panel=()=>({}),gem='gem',seedStream=()=>()=>.43;
 eval(src.slice(src.indexOf('function geology('),src.indexOf(' function meadow()'))+';ruin(o)');

 return calls
}
for(const [group,kind,rx,ry] of [[0,'summit',175,107],[1,'temple',128,81],[2,'scree',151,82],[3,'rift',176,79],[7,'temple',127,79]]){
 const o={kind,group,w:rx*2,h:ry*2,rx,ry,cx:900,cy:900,verts:[],k:1,angle:.34,stone:true,x:900-rx,y:900-ry,hp:Infinity};
 const far=capture(o,300);
 assert(far.length>50);
 assert(!far.some(c=>c[0]==='obj'&&c[2]==='cube'));
 if(kind==='temple')assert(far.some(c=>c[0]==='emit'));
 for(const call of far)for(const v of call)if(typeof v==='number')assert(Number.isFinite(v));
 for(const distance of [110,50,19,8])assert.deepEqual(capture(o,distance),far)
}
console.log('All four terrain profiles stable')
