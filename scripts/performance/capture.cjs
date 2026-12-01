const fs=require('node:fs'),path=require('node:path'),cp=require('node:child_process'),assert=require('node:assert/strict'),zlib=require('node:zlib');
const root=path.resolve(__dirname,'../..'),adb=path.join(process.env.ANDROID_HOME||'C:/Users/Arzad/AppData/Local/Android/Sdk','platform-tools/adb.exe');
function device(...args){return cp.execFileSync(adb,['-s',process.env.ANDROID_SERIAL||'emulator-5554',...args],{encoding:'utf8',timeout:20000,windowsHide:true});}
function frames(source){
 const rows=[];let fields;
 for(const line of source.split(/\r?\n/)){
  if(line.startsWith('Flags,')){fields=line.split(',');continue;}
  if(!fields||!/^\d+,/.test(line))continue;
  const values=line.split(',').map(Number), get=name=>values[fields.indexOf(name)];
  if(get('Flags')!==0)continue;
  const duration=(get('FrameCompleted')-get('IntendedVsync'))/1e6;
  if(Number.isFinite(duration)&&duration>0&&duration<60000)rows.push(duration);
 }
 return rows;
}
const summarize=values=>{const sorted=values.slice().sort((a,b)=>a-b);return {count:sorted.length,p50:sorted[Math.floor(sorted.length*.5)]??null,p90:sorted[Math.floor(sorted.length*.9)]??null,p95:sorted[Math.floor(sorted.length*.95)]??null,over16_67ms:sorted.filter(x=>x>1000/60).length,over700ms:sorted.filter(x=>x>700).length};};
function pss(text){return Number(text.match(/TOTAL PSS:\s*(\d+)/)?.[1]||text.match(/^\s*TOTAL\s+(\d+)/m)?.[1])||null;}
function histogram(text){
 const number=pattern=>Number(text.match(pattern)?.[1])||0;
 const total=number(/Total frames rendered:\s*(\d+)/);
 return {total,janky:number(/Janky frames:\s*(\d+)/),p50:total?number(/50th percentile:\s*(\d+)ms/):null,p90:total?number(/90th percentile:\s*(\d+)ms/):null,p95:total?number(/95th percentile:\s*(\d+)ms/):null,p99:total?number(/99th percentile:\s*(\d+)ms/):null};
}
if(require.main===module){
 const [action,tag]=process.argv.slice(2);assert(['begin','end'].includes(action)&&/^[a-z0-9-]+$/.test(tag||''),'Usage: node capture.cjs begin|end baseline-tabs-1');
 const folder=path.join(root,'.cache/performance/native',tag);fs.mkdirSync(folder,{recursive:true});
 if(action==='begin'){
  const config=`buffers { size_kb: 65536 fill_policy: RING_BUFFER }\nduration_ms: 600000\ndata_sources { config { name: "linux.ftrace" ftrace_config { ftrace_events: "sched/sched_switch" ftrace_events: "sched/sched_wakeup" ftrace_events: "power/cpu_frequency" atrace_categories: "gfx" atrace_categories: "view" atrace_categories: "input" atrace_categories: "am" atrace_categories: "wm" atrace_apps: "com.babybookplus" } } }\ndata_sources { config { name: "linux.process_stats" process_stats_config { scan_all_processes_on_start: true } } }`;
  const local=path.join(folder,'config.pbtxt');fs.writeFileSync(local,config);
  let pid=null;
  if(process.env.BABYBOOK_PERF_NATIVE_TRACE!=='0'){
   device('push',local,'/data/local/tmp/bbperf-config');
   const output=device('shell',`cat /data/local/tmp/bbperf-config | perfetto --txt -c - -o /data/misc/perfetto-traces/${tag}.perfetto-trace -d`);
   fs.writeFileSync(path.join(folder,'perfetto-start.txt'),output);
   pid=output.match(/^\s*(\d+)\s*$/m)?.[1];assert(pid,'Missing Perfetto process ID');
  }
  const memory=device('shell','dumpsys','meminfo','com.babybookplus');fs.writeFileSync(path.join(folder,'memory-before.txt'),memory);
  device('shell','dumpsys','gfxinfo','com.babybookplus','reset');
  const deviceMs=Number(device('shell','date','+%s%3N').trim());assert(Number.isSafeInteger(deviceMs)&&deviceMs>1e12);
  const deviceEpoch=String(Math.floor(deviceMs/1000));
  const info={sdk:device('shell','getprop','ro.build.version.sdk').trim(),abi:device('shell','getprop','ro.product.cpu.abi').trim(),size:device('shell','wm','size').trim(),density:device('shell','wm','density').trim()};
  fs.writeFileSync(path.join(folder,'start.json'),JSON.stringify({wall:new Date().toISOString(),deviceMs,deviceEpoch,pid,pssKB:pss(memory),device:info}));
  console.log({tag,pid,pssKB:pss(memory)});
 }else{
  const start=JSON.parse(fs.readFileSync(path.join(folder,'start.json')));
  const endedDeviceMs=Number(device('shell','date','+%s%3N').trim());
  const gfx=device('shell','dumpsys','gfxinfo','com.babybookplus','framestats');fs.writeFileSync(path.join(folder,'frames.txt'),gfx);
  const memory=device('shell','dumpsys','meminfo','com.babybookplus');fs.writeFileSync(path.join(folder,'memory-after.txt'),memory);
  let traceFile=null,traceBytes=0,compressedTraceBytes=0;
  if(start.pid&&/^\d+$/.test(start.pid)){
   try{device('shell','kill','-INT',start.pid);}catch{}
   for(let attempt=0;attempt<40;attempt++){
    const status=device('shell',`if [ -d /proc/${start.pid} ]; then echo running; else echo stopped; fi`).trim();
    if(status==='stopped')break;
    Atomics.wait(new Int32Array(new SharedArrayBuffer(4)),0,0,250);
   }
  device('pull',`/data/misc/perfetto-traces/${tag}.perfetto-trace`,path.join(folder,'trace.perfetto-trace'));
  traceBytes=fs.statSync(path.join(folder,'trace.perfetto-trace')).size;assert(traceBytes>0,'Perfetto trace is empty');
  traceFile='trace.perfetto-trace.gz';
  fs.writeFileSync(path.join(folder,traceFile),zlib.gzipSync(fs.readFileSync(path.join(folder,'trace.perfetto-trace')),{level:1}));
  compressedTraceBytes=fs.statSync(path.join(folder,traceFile)).size;
  fs.unlinkSync(path.join(folder,'trace.perfetto-trace'));
  device('shell','rm',`/data/misc/perfetto-traces/${tag}.perfetto-trace`);
  }
  let packagePid=null;try{packagePid=device('shell','pidof','com.babybookplus').trim();}catch{}
  const logs=device('logcat','-d','-T',start.deviceEpoch+'.000','-s','ReactNativeJS:I','*:S').split(/\r?\n/).filter(line=>line.includes('BBPERF '));
  fs.writeFileSync(path.join(folder,'js-metrics.jsonl'),logs.map(line=>line.slice(line.indexOf('BBPERF ')+7)).join('\n'));
  const summary={tag,started:start.wall,ended:new Date().toISOString(),startedDeviceMs:start.deviceMs,endedDeviceMs,device:start.device,packagePid,traceFile,traceBytes,compressedTraceBytes,histogram:histogram(gfx),recentFrameWindow:summarize(frames(gfx)),pssBeforeKB:start.pssKB,pssAfterKB:pss(memory)};
  fs.writeFileSync(path.join(folder,'summary.json'),JSON.stringify(summary,null,2));console.log(summary);
 }
}
module.exports={frames,summarize,pss,histogram};
