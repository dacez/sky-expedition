// node tests/desktop.cjs — run the shipped script with a limited canvas implementation.
const assert=require('node:assert/strict');
const html=require('node:fs').readFileSync(require('node:path').join(__dirname,'../index.html'),'utf8');
const src=html.split('<script>')[1].split('</script>')[0];
const elements={},events={},noop=()=>{};
const context=new Proxy({roundRect:undefined,createLinearGradient:()=>({addColorStop:noop}),createRadialGradient:()=>({addColorStop:noop})},{get:(o,k)=>k in o?o[k]:noop});
let next,focus,contexts=0;
const window={location:{search:'?render=2d'}},innerWidth=3840,innerHeight=2160,devicePixelRatio=2;
const requestAnimationFrame=f=>next=f,addEventListener=(k,f)=>events[k]=f;
const Image=class{constructor(){this.width=this.naturalWidth=this.height=300;this.complete=true}};
const elem=id=>({style:{setProperty:noop},innerHTML:'',focus:()=>focus=id,classList:{add:noop,remove:noop,toggle:noop},
 addEventListener:(k,f)=>events[id+k]=f,getContext:k=>{if(k==='2d')return context;contexts++;return null}});
const document={createElement:elem,addEventListener:noop,getElementById:id=>elements[id]||(elements[id]=elem(id))};
function check(){
 assert.equal(contexts,1);
 start('warrior');assert.equal(mode,'graphics');assert(!p);
 makeStage=()=>({render:noop});retryStage();assert.equal(mode,'menu');
 events.overlayclick({target:{closest:()=>({dataset:{role:'warrior'}})}});
 assert.equal(focus,'game');
 assert(canvas.width*canvas.height<=3600000);
 const e={key:'Process',code:'KeyW',preventDefault:noop};
 events.keydown(e);
 const y0=p.y;
 for(let i=0;i<15;i++)next(1000+16*i);
 assert(p.y<y0);
 events.keyup({...e,key:'w'});
 assert(!keys.has('w'));
 events.keydown({...e,metaKey:true});assert(!keys.has('w'));
 events.gamemousedown({button:0,clientX:20,clientY:30,preventDefault:noop});
 events.mousemove({clientX:140,clientY:30});assert(joy.x>0);
 events.mouseup();assert.equal(joy.id,null);
 events.keydown({...e,code:'Escape'});assert.equal(mode,'pause');
 events.keydown({...e,code:'Escape'});assert.equal(mode,'play');
 const before=elapsed;
 next(last+150);assert(Math.abs(elapsed-before-.15)<1e-6);
 next(last+5000);assert(Math.abs(elapsed-before-.31)<1e-6);
 const player=p;
 stage={render:noop};
 for(let i=0;i<14;i++)monitorFrame(200);
 assert(stage);assert(canvas.width*canvas.height<=1000000);
 for(let i=0;i<14;i++)monitorFrame(200);
 assert(stage);assert.equal(p,player);assert(canvas.width*canvas.height<=620000);
 stage={render(){throw Error('simulated WebGL failure')}};
 draw();assert.equal(stage,null);assert.equal(p,player);assert.equal(mode,'graphics');retryStage();assert.equal(p,player);assert.equal(mode,'play');
 console.log('Desktop controls and WebGL recovery passed');
}
eval(src+'\n('+check.toString()+')()');
