const assert=require('node:assert/strict'),fs=require('node:fs');
const {transformSync}=require('@babel/core');
const slots=[],effects=[],animations=[];let cursor=0;
const React={
    useRef(value){const i=cursor++;return slots[i]||=( {current:value} );},
    useState(value){const i=cursor++;if(!(i in slots))slots[i]=value;return[slots[i],v=>slots[i]=v];},
    useMemo(fn){cursor++;return fn();},
    useLayoutEffect(fn,deps){const i=cursor++,old=slots[i];if(!old||deps.some((v,j)=>v!==old.deps[j]))effects.push(()=>{old?.cleanup?.();slots[i]={deps,cleanup:fn()};});},
    useEffect(fn,deps){React.useLayoutEffect(fn,deps);},
};
class Value{
    constructor(value){this.value=value;this.listeners=new Map();}
    addListener(fn){const id=this.listeners.size+1;this.listeners.set(id,fn);return id;}
    removeListener(id){this.listeners.delete(id);}
    interpolate(config){return config;}
    tick(value){for(const fn of this.listeners.values())fn({value});}
}
const Animated={Value,timing(progress,options){const animation={progress,options,stopped:false,start(fn){this.complete=fn;},stop(){this.stopped=true;}};animations.push(animation);return animation;}};
const loaded={exports:{}};
const code=transformSync(fs.readFileSync(__dirname+'/NutritionMotion.js','utf8'),{babelrc:false,configFile:false,plugins:['@babel/plugin-transform-modules-commonjs']}).code;
new Function('require','module','exports',code)(name=>{
    if(name==='react')return React;
    if(name==='react-native')return{Animated};
    if(name==='./RollingNumber')return{NUMBER_DURATION:1200,smooth:v=>v*v*(3-2*v)};
    assert.fail(name);
},loaded,loaded.exports);
let props={label:'10',heights:{a:100},dataKey:'first',width:300,ready:true,reducedMotion:false};
function draw(){cursor=0;const value=loaded.exports.useNutritionMotion(props);while(effects.length)effects.shift()();return value;}
draw();let frame=draw();assert(frame.animated);assert.equal(animations[0].options.duration,1200);assert.equal(animations[0].options.useNativeDriver,false);
animations[0].progress.tick(.5);
props={...props,label:'20',heights:{a:200},dataKey:'second'};draw();frame=draw();
assert(animations[0].stopped);assert.equal(animations[0].progress.listeners.size,0);assert.equal(frame.fromValue,5);
const start=frame.fromHeights.a;assert(Math.abs(start-100*(20/27))<1e-8);
animations[1].progress.tick(.5);assert.equal(frame.fromHeights.a,start,'Start snapshot remains immutable during playback');
props={...props,reducedMotion:true};draw();frame=draw();assert(!frame.animated);assert.equal(frame.toValue,20);assert(animations[1].stopped);
const before=frame;animations[1].complete({finished:true});frame=draw();assert.equal(frame.fromValue,before.fromValue,'Cancelled completion cannot overwrite settled state');
for(const slot of slots)slot?.cleanup?.();assert(animations.every(a=>a.progress.listeners.size===0));
console.log('Nutrition motion passed: unchanged driver/duration, interruption continuity, immutable start heights, reduced motion, stale completion and cleanup.');
