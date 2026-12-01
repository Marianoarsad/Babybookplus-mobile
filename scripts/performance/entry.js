/* global performance, PerformanceObserver */
// Explicit QA entry only; normal index.js never imports this module.
const React = require('react');
const {AppRegistry, AppState} = require('react-native');
const {registerRootComponent} = require('expo');
const {createFixture} = require('./fixture.cjs');
const fixture=createFixture(Number(process.env.EXPO_PUBLIC_PERF_ROWS || 7500));
const metrics={fixtureRows:fixture.totalRows,requests:{},store:[],commits:[],frames:[],marks:[]};
const start=performance.now();metrics.clock={wall:Date.now(),js:start};
const initialView=process.env.EXPO_PUBLIC_PERF_START_VIEW==='allActivity'?'allActivity':'dashboard';
const readDelay=Number(process.env.EXPO_PUBLIC_PERF_READ_DELAY_MS||100);
if(!Number.isFinite(readDelay)||readDelay<0||readDelay>5000)throw Error('Invalid fixture read delay');
let sequence=0;
const emit=(type,value)=>console.info('BBPERF '+JSON.stringify({type,sequence:++sequence,wall:Date.now(),...value}));
emit('init',{fixtureRows:fixture.totalRows,clock:metrics.clock,initialView,readDelay,reactProfiling:process.env.EXPO_PUBLIC_PERF_REACT_PROFILE==='1'});
metrics.observed=[];
metrics.supportedEntries=global.PerformanceObserver?.supportedEntryTypes || [];
if(global.PerformanceObserver) {
    for(const type of ['longtask','event'].filter(type=>metrics.supportedEntries.includes(type))) {
    const observer=new PerformanceObserver(list=>{
        for(const entry of list.getEntries()) if(metrics.observed.length<10000)
            metrics.observed.push({type:entry.entryType,name:entry.name,startTime:entry.startTime,duration:entry.duration,processingStart:entry.processingStart,processingEnd:entry.processingEnd,wall:metrics.clock.wall+entry.startTime-metrics.clock.js});
    });
    observer.observe(type==='event'?{type,durationThreshold:0}:{type});
    }
}
global.__bbPerf={metrics,initialView,mark:(name,detail='')=>{const mark={name,detail,at:performance.now()-start};metrics.marks.push(mark);if(name==='view-commit')metrics.view=detail;emit('mark',mark);}};
global.fetch=async (input,options={})=>{
    const began=performance.now();
    const url=String(input), method=options.method || 'GET';
    if(!url.startsWith('https://babybook-xi2w.onrender.com/api/')) throw Error('QA blocks all external fetches');
    const route=new URL(url).pathname.replace(/fixture-[ab]/g,':child');
    const key=method+' '+route;
    const entry=metrics.requests[key] ||= {count:0,bytes:0,totalMs:0};entry.count++;
    const body=JSON.stringify(fixture.response(url,method));entry.bytes+=body.length;
    emit('request-start',{route:key,bytes:body.length});
    // Only ASCII fixtures are used; this length is their UTF-8 byte count.
    const recordRead=method==='GET' && /^\/api\/children\/:child\/(growth|nutrition|vaccinations|checkups|medical-history|milestones|memories|calendar-events)$/.test(route);
    await new Promise(resolve=>setTimeout(resolve,recordRead?readDelay:100));
    if(options.signal?.aborted) {emit('request-abort',{route:key});throw Error('Fixture request aborted');}
    entry.totalMs+=performance.now()-began;
    emit('request-end',{route:key,ms:performance.now()-began});
    return {ok:true,status:200,text:async()=>body};
};
const store=require('../../src/utils/recordStore.cjs');
for(const name of ['acceptFetch','invalidateReads','confirm']) {
    const original=store[name];
    store[name]=(...args)=>{const began=performance.now();const result=original(...args);metrics.store.push({operation:name,resource:name==='acceptFetch'?args[1]:undefined,rows:name==='acceptFetch'?args[2]?.length:undefined,ms:performance.now()-began,wall:Date.now()});return result;};
}
let last=performance.now();
function frame(now){if(metrics.frames.length<20000)metrics.frames.push(now-last);last=now;requestAnimationFrame(frame);}
requestAnimationFrame(frame);
const stats=values=>{const sorted=values.slice().sort((a,b)=>a-b);return {count:sorted.length,p50:sorted[Math.floor(sorted.length*.5)]||0,p90:sorted[Math.floor(sorted.length*.9)]||0,p95:sorted[Math.floor(sorted.length*.95)]||0,max:sorted.at(-1)||0};};
let emitted=0;
const flush=()=>{
    emit('timing',{fixtureRows:metrics.fixtureRows,clock:metrics.clock,frames:stats(metrics.frames),store:stats(metrics.store.map(x=>x.ms)),react:stats(metrics.commits.map(x=>x.actualDuration)),supportedEntries:metrics.supportedEntries,longTasks:stats(metrics.observed.filter(x=>x.type==='longtask').map(x=>x.duration)),inputDelay:stats(metrics.observed.filter(x=>x.type==='event').map(x=>x.processingStart-x.startTime)),marks:metrics.marks.slice(-12)});
    for(const [route,value] of Object.entries(metrics.requests))emit('request',{route,...value});
    for(const entry of metrics.store.splice(0))emit('store',entry);
    for(const entry of metrics.commits.splice(0))emit('react-commit',entry);
    for(const entry of metrics.observed.slice(emitted))emit(entry.type,entry);
    emitted=metrics.observed.length;
};
AppState.addEventListener('change',state=>{if(state!=='active')flush();});
setInterval(flush,10000);
const App=require('../../src/App').default;
function ProfiledApp(){return React.createElement(React.Profiler,{id:'App',onRender:(id,phase,actualDuration,baseDuration,renderStart,commitTime)=>{
    metrics.commits.push({id,view:metrics.view,phase,actualDuration,baseDuration,renderStart,commitTime,wall:Date.now()});
}},React.createElement(App));}
AppRegistry.registerComponent('BabyBookPlus',()=>ProfiledApp);
registerRootComponent(ProfiledApp);

module.exports=ProfiledApp;
