// Compare draw commands at fixed world positions as an actor approaches.
const assert=require('node:assert/strict');
const src=require('node:fs').readFileSync(require('node:path').join(__dirname,'../index.html'),'utf8');
function capture(o,distance){
 const p={x:o.x+o.w/2,y:o.y-distance},en=[{...p,r:17}];
 const calls=[],ctx={save(){},restore(){},globalAlpha:1};
 const record=name=>(...args)=>calls.push([name,ctx.globalAlpha,...args]);
 const place=record('place'),obj=record('obj'),emit=record('emit'),rod=record('rod'),ivy=record('ivy'),rune=record('rune');
 const cube='cube',disk='disk',block='block',rock='rock',pi=Math.PI;
 const imageAt=record('image'),groundShadow=record('shadow'),CONFIG={map:{crateHP:34}};
 eval(src.slice(src.indexOf('function ruin(o)'),src.indexOf(' function meadow()'))+';ruin(o)');
 eval(src.slice(src.indexOf('function obstacle(o)'),src.indexOf('const pose=new WeakMap'))+';obstacle(o)');
 return calls
}
for(const [stone,w,h] of [[true,120,54],[true,84,42],[false,44,44]]){
 const o={stone,w,h,x:900,y:900,hp:34};
 const far=capture(o,300);
 assert(far.some(c=>c[0]==='image'));
 if(stone)assert(far.some(c=>c[0]==='rune'));
 for(const distance of [110,50,19,8])assert.deepEqual(capture(o,distance),far)
}
console.log('Obstacle appearance stable');
