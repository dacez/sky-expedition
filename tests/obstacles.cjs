// Compare draw commands at fixed world positions as an actor approaches.
const assert=require('node:assert/strict');
const src=require('node:fs').readFileSync(require('node:path').join(__dirname,'../index.html'),'utf8');
function capture(o,distance){
 const p={x:o.x+o.w/2,y:o.y-distance},en=[{...p,r:17}];
 const calls=[],ctx={save(){},restore(){},globalAlpha:1};
 const record=name=>(...args)=>calls.push([name,ctx.globalAlpha,...args]);
 const place=record('place'),obj=record('obj'),emit=record('emit'),rod=record('rod'),ivy=record('ivy'),rune=record('rune');
 const cube='cube',disk='disk',block='block',rock='rock',pi=Math.PI,TAU=2*pi;
 const upload=()=>({}),norm=x=>x,cross=(a,b)=>a,primitive=()=>({}),panel=()=>({}),gem='gem',seedStream=()=>()=>.43;
 eval(src.slice(src.indexOf('function ruin(o)'),src.indexOf(' function meadow()'))+';ruin(o)');

 return calls
}
for(const [group,kind,w,h] of [[0,'arcade',63,258],[1,'shrine',86,131],[2,'stair',250,63],[3,'gate',172,54],[5,'fallen',163,68]]){
 const o={kind,group,part:0,stone:true,w,h,x:900,y:900,hp:Infinity};
 const far=capture(o,300);
 assert(far.length>0);
 if(kind==='arcade')assert(far.some(c=>c[0]==='rune'));
 for(const distance of [110,50,19,8])assert.deepEqual(capture(o,distance),far)
}
console.log('Obstacle appearance stable');
