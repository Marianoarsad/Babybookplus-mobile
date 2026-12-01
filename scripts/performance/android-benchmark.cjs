const fs=require('node:fs'),path=require('node:path'),cp=require('node:child_process'),crypto=require('node:crypto'),assert=require('node:assert/strict');
const {XMLParser}=require('fast-xml-parser');
const root=path.resolve(__dirname,'../..'),folder=path.join(root,'.cache/performance/native');
const adb=path.join(process.env.ANDROID_HOME||'C:/Users/Arzad/AppData/Local/Android/Sdk','platform-tools/adb.exe');
function device(...args){return cp.execFileSync(adb,['-s',process.env.ANDROID_SERIAL||'emulator-5554',...args],{encoding:'utf8',timeout:30000,windowsHide:true,maxBuffer:8*1024*1024});}
function nodes(xml){
 const result=[],parsed=new XMLParser({ignoreAttributes:false,attributeNamePrefix:''}).parse(xml);
 const visit=value=>{if(!value||typeof value!=='object')return;for(const node of [].concat(value)){if(node.bounds)result.push(node);if(node.node)visit(node.node);}};
 visit(parsed.hierarchy?.node);return result;
}
function bounds(node){const values=/^\[(\d+),(\d+)\]\[(\d+),(\d+)\]$/.exec(node.bounds||'')?.slice(1).map(Number);assert(values&&values[2]>values[0]&&values[3]>values[1],'Invalid native bounds');return values;}
function resumedActivity(source){
 const line=source.split(/\r?\n/).find(value=>/^\s*(?:mResumedActivity|topResumedActivity|ResumedActivity)\s*[:=]/.test(value));
 assert(line,'Unsupported Android activity-focus output');return line;
}
function verifyQA(){
 const apk=device('shell','pm','path','com.babybookplus').trim().replace(/^package:/,'');
 assert(/^\/data\/app\/[\w~+./=-]+\/base\.apk$/.test(apk),'Unexpected installed package path');
 const hash=device('shell','sha256sum',apk).split(/\s/)[0].toLowerCase();
 const variants=['baseline-final','candidate','baseline-small','candidate-small','baseline-activity','candidate-activity','baseline-profile','candidate-profile'];
 const choices=[...variants.flatMap(name=>[name+'.apk',name+'-35.apk']),'candidate-final-35.apk',...['before','after'].flatMap(phase=>[`candidate-blur-${phase}.apk`,`candidate-small-blur-${phase}.apk`])];
 choices.push(...['before','after'].flatMap(phase=>[`candidate-detail-${phase}.apk`,`candidate-small-detail-${phase}.apk`]));
 choices.push(...[1,2,3,4,5,6].flatMap(n=>['before','after'].flatMap(phase=>[`candidate-g${n}-${phase}.apk`,`candidate-small-g${n}-${phase}.apk`])));
 choices.push('candidate-g1-compat.apk');
 choices.push('candidate-profile-redraw-before.apk');
 choices.push('candidate-profile-redraw-after.apk','candidate-redraw-after.apk');
 choices.push('candidate-small-redraw-validated.apk');
 choices.push('candidate-tabs-static-growth.apk','candidate-tabs-full.apk','candidate-small-tabs-full.apk');
 choices.push('candidate-tabs-full-v2.apk','candidate-small-tabs-full-v2.apk');
 choices.push('candidate-tabs-focused.apk','candidate-small-tabs-focused.apk');
 choices.push('candidate-profile-tabs-final.apk');
 choices.push('candidate-tabs-months.apk','candidate-small-tabs-months.apk');
 choices.push('candidate-tabs-final.apk','candidate-small-tabs-final.apk');
 const expected=process.env.BABYBOOK_QA_APK;assert(!expected||choices.includes(expected),'Explicit fixture APK is outside the allowlist');
 const match=(expected?[expected]:choices).find(name=>fs.existsSync(path.join(folder,name))&&crypto.createHash('sha256').update(fs.readFileSync(path.join(folder,name))).digest('hex')===hash);
 assert(match,'Refusing UI input: installed APK is not one of this pass\'s isolated fixture builds');return {apk:match,sha256:hash};
}
function tree(){
 for(let attempt=0;attempt<3;attempt++){
  const output=device('shell','uiautomator','dump','/data/local/tmp/bbperf-ui.xml');
  if(output.includes('dumped to:'))return nodes(device('shell','cat','/data/local/tmp/bbperf-ui.xml'));
 }
 throw Error('Native accessibility dump unavailable; refusing stale bounds');
}
const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms));
const allowed=new Set(['Home','Health','Growth','Nutrition','Calendar','Gallery','Search records','Add a record','Add Growth','Cancel','Back','Back to Add a record','Close','Alex','Sam','Alex Fixture','Sam Fixture']);
function tapNode(node){assert(node?.package==='com.babybookplus'&&node.enabled==='true'&&node.clickable==='true','Expected an enabled fixture-app control');const [x1,y1,x2,y2]=bounds(node),x=String(Math.round((x1+x2)/2)),y=String(Math.round((y1+y2)/2));device('shell','input','swipe',x,y,x,y,'100');}
function tap(label){assert(allowed.has(label),'Control is outside the read-only benchmark');const found=tree().filter(n=>n['content-desc']===label&&n.clickable==='true').sort((a,b)=>area(a)-area(b));assert(found.length,`Missing ${label}`);tapNode(found[0]);}
function area(node){const [x1,y1,x2,y2]=bounds(node);return (x2-x1)*(y2-y1);}
function scroll(direction='down'){
 const target=tree().filter(n=>n.scrollable==='true'&&n.class==='android.widget.ScrollView').sort((a,b)=>(bounds(b)[3]-bounds(b)[1])-(bounds(a)[3]-bounds(a)[1]))[0];assert(target,'No vertical scroll view');
 const [x1,y1,x2,y2]=bounds(target),x=Math.round((x1+x2)/2),top=Math.round(y1+(y2-y1)*.28),bottom=Math.round(y1+(y2-y1)*.72);
 device('shell','input','swipe',String(x),String(direction==='down'?bottom:top),String(x),String(direction==='down'?top:bottom),'600');
}
function capture(action,tag){return cp.execFileSync(process.execPath,[path.join(__dirname,'capture.cjs'),action,tag],{cwd:root,encoding:'utf8',timeout:45000,windowsHide:true});}
async function tabs(){
 for(const label of ['Health','Growth','Nutrition','Calendar','Home']){tap(label);await wait(5000);assert(tree().some(n=>n['content-desc']===label&&n.selected==='true'),`Tab did not respond: ${label}`);if(['Growth','Nutrition','Calendar'].includes(label)){scroll();await wait(2000);}console.log('Observed tab',label);}
}
function logs(){
 const pid=device('shell','pidof','com.babybookplus').trim();assert(/^\d+$/.test(pid));
 return device('logcat','-d','-v','raw','--pid='+pid,'-s','ReactNativeJS:I','*:S').split(/\r?\n/).filter(line=>line.includes('BBPERF ')).flatMap(line=>{try{return [JSON.parse(line.slice(line.indexOf('BBPERF ')+7))];}catch{return [];}});
}
async function until(predicate,timeout=60000){const end=Date.now()+timeout;while(Date.now()<end){if(predicate())return;await wait(500);}throw Error('Timed out waiting for fixture UI');}
function keyboardBack(){if(/mInputShown=true/.test(device('shell','dumpsys','input_method')))device('shell','input','keyevent','KEYCODE_BACK');}
function dragGrabber(expand){
 const grabber=tree().find(n=>n['resource-id']?.endsWith('sheet-grabber'));assert(grabber,'Missing sheet grabber');
 const [x1,y1,x2,y2]=bounds(grabber),x=Math.round((x1+x2)/2),y=Math.round((y1+y2)/2);
 device('shell','input','swipe',String(x),String(y),String(x),String(Math.max(100,y+(expand?-600:600))),'450');
}
let activeBuild;
async function search(){
 const since=Date.now();tap('Search records');await wait(5000);
 const input=tree().find(n=>n.class==='android.widget.EditText'&&n.focused==='true'&&n.package==='com.babybookplus'&&n.password!=='true');assert(input,'Search input did not focus');
 const inputs=[];
 for(const letter of ['f','i','x']){
  const beforeMs=Number(device('shell','date','+%s%3N').trim());device('shell','input','text',letter);
  const afterMs=Number(device('shell','date','+%s%3N').trim());assert(Number.isSafeInteger(beforeMs)&&beforeMs>1e12&&afterMs>=beforeMs,'Invalid device input clock');
  inputs.push({length:inputs.length+1,beforeMs,afterMs});await wait(300);
 }
 fs.writeFileSync(path.join(folder,process.argv[3]+'-search','input-brackets.json'),JSON.stringify(inputs));
 const expected=activeBuild.apk.includes('small')?14:5624;
 await until(()=>logs().some(row=>row.type==='mark'&&row.name==='search-results-commit'&&row.detail.length===3&&row.detail.count===expected&&row.wall>=since),90000);
 assert(tree().some(n=>n.text===String(expected)),'Missing complete Search result count');
 keyboardBack();await wait(500);
 const list=tree().filter(n=>n.scrollable==='true'&&/ScrollView|RecyclerView/.test(n.class)).sort((a,b)=>area(b)-area(a))[0];
 if(list){const [x1,y1,x2,y2]=bounds(list);device('shell','input','swipe',String(Math.round((x1+x2)/2)),String(Math.round(y1+(y2-y1)*.7)),String(Math.round((x1+x2)/2)),String(Math.round(y1+(y2-y1)*.3)),'600');}
 tap('Back');await wait(2000);
}
async function forms(){
 tap('Add a record');await wait(1000);await until(()=>tree().some(n=>n['resource-id']?.endsWith('sheet-grabber')),15000);dragGrabber(true);await wait(1000);dragGrabber(false);await wait(1000);
 tap('Add Growth');await wait(2500);await until(()=>tree().some(n=>n.text==='Add Measurement'));
 dragGrabber(true);await wait(1000);
 let note=tree().find(n=>n.class==='android.widget.EditText'&&/weighed with clothes/.test(n.text));
 if(!note){scroll();await wait(1000);note=tree().find(n=>n.class==='android.widget.EditText'&&/weighed with clothes/.test(n.text));}
 assert(note,'Notes field not accessible');tapNode(note);await wait(1500);keyboardBack();await wait(1000);
 tap('Back to Add a record');await wait(2500);tap('Cancel');await wait(2500);
 assert(!tree().some(n=>n.text==='Add a record'),'Add sheet failed to dismiss');
 tap('Home');await wait(2000);
}
async function child(){
 tap('Alex Fixture');await wait(1000);tap('Sam Fixture');await wait(5000);
 assert(tree().some(n=>n['content-desc']==='Sam Fixture'),'Child switch did not select Sam');
 tap('Sam Fixture');await wait(1000);tap('Alex Fixture');await wait(5000);
 assert(tree().some(n=>n['content-desc']==='Alex Fixture'),'Child switch did not restore Alex');
}
async function foreground(){
 device('shell','input','keyevent','KEYCODE_HOME');await wait(2000);
 device('shell','am','start','-W','-n','com.babybookplus/.MainActivity');await wait(5000);
 assert(tree().some(n=>n['content-desc']==='Home'&&n.selected==='true'),'Foreground failed to restore Home');
}
async function idle(){
 assert(tree().some(n=>n['content-desc']==='Home'&&n.selected==='true'),'Idle capture requires Home');
 await wait(100000);
 assert(tree().some(n=>n['content-desc']==='Home'&&n.selected==='true'),'Idle capture left Home');
}
async function gallery(){
 tap('Growth');await wait(5000);tap('Gallery');await wait(5000);
 const more=async remaining=>{
  const label=`Show more memories and milestones, ${remaining} remaining`;
  for(let attempt=0;attempt<12;attempt++){
   const current=tree(),nav=current.find(n=>n['content-desc']==='Home'&&n.clickable==='true');assert(nav,'Missing fixed navigation');
   const button=current.find(n=>{if(n['content-desc']!==label||n.clickable!=='true')return false;try{const b=bounds(n);return b[1]>0&&b[3]<bounds(nav)[1]-12;}catch{return false;}});
   if(button)return button;scroll();await wait(500);
  }
  throw Error('Missing unobstructed Gallery pagination: '+remaining);
 };
 const button=await more(1864);tapNode(button);await wait(2500);
 await more(1854);
 fs.writeFileSync(path.join(folder,process.argv[3]+'-gallery','pagination.json'),JSON.stringify({total:1874,visibleBefore:10,visibleAfter:20,remaining:1854}));
 scroll();await wait(1000);tap('Home');await wait(2000);
}
async function interaction(){
 const launched=Number(device('shell','date','+%s%3N').trim());
 const launch=device('shell','am','start','-W','-n','com.babybookplus/.MainActivity');
 fs.writeFileSync(path.join(folder,process.argv[3]+'-interaction','launch.txt'),launch);
 let control;
 await until(()=>{control=tree().find(n=>n['content-desc']==='Health'&&n.clickable==='true'&&n.enabled==='true');return Boolean(control);});
 const beforeTap=Number(device('shell','date','+%s%3N').trim());tapNode(control);
 await until(()=>tree().some(n=>n['content-desc']==='Health'&&n.selected==='true'));
 const confirmed=Number(device('shell','date','+%s%3N').trim());
 fs.writeFileSync(path.join(folder,process.argv[3]+'-interaction','probe.json'),JSON.stringify({launched,beforeTap,confirmed,firstConfirmedInteractionUpperBoundMs:confirmed-launched,note:'Includes accessibility polling overhead; native semantic selection, not a presentation timestamp'}));
 await wait(5000);
}
async function graphics(){
 for(let i=0;i<3;i++){
  tap('Search records');await wait(1500);keyboardBack();tap('Back');await wait(1500);
  tap('Add a record');await wait(1500);tap('Cancel');await wait(1500);
 }
}
async function cards(){
 for(const label of ['Home','Health']){tap(label);await wait(2000);for(let i=0;i<3;i++){scroll();await wait(500);}scroll('up');await wait(500);}
 tap('Growth');await wait(2500);tap('Gallery');await wait(2500);
 const list=tree().find(n=>n.scrollable==='true'&&n.class==='android.widget.ScrollView');
 if(list){scroll();await wait(700);scroll('up');await wait(700);}
 tap('Home');await wait(2000);
}
async function drawing(){
 tap('Growth');await wait(5000);tap('Gallery');await wait(5000);scroll();await wait(1000);scroll();await wait(1000);
 tap('Search records');await wait(5000);keyboardBack();tap('Back');await wait(2500);
 tap('Add a record');await wait(1500);tap('Cancel');await wait(2500);
}
async function activity(){
 assert(activeBuild.apk.includes('activity'),'Recent Activity requires its isolated entry build');
 device('shell','am','force-stop','com.babybookplus');
 device('shell','am','start','-W','-n','com.babybookplus/.MainActivity');
 await until(()=>logs().some(row=>row.type==='request-start'&&/\/vaccinations$/.test(row.route)));
 await wait(2500);
 const issued=Number(device('shell','date','+%s%3N').trim());
 device('shell','input','keyevent','KEYCODE_BACK');await wait(700);
 const resumed=resumedActivity(device('shell','dumpsys','activity','activities'));
 const result={issued,readDelayMs:5000,remainedInApp:resumed.includes('com.babybookplus'),resumed};
 fs.writeFileSync(path.join(folder,process.argv[3]+'-activity','back-result.json'),JSON.stringify(result));
 assert.equal(result.remainedInApp,activeBuild.apk.startsWith('baseline'),'Unexpected Back behavior during ordinary reads');
 await wait(12000);
 device('shell','am','start','-W','-n','com.babybookplus/.MainActivity');await wait(5000);
 assert(tree().some(n=>n.text==='Recent Activity'),'Recent Activity failed to return');scroll();
}
async function section(tag,name,run){console.log(capture('begin',tag+'-'+name));try{await run();}finally{console.log(capture('end',tag+'-'+name));}}
const extraScenarios=require('./graphics-scenarios.cjs')({nodes,bounds,tree,tap,tapNode,scroll,dragGrabber},device,wait);
if(require.main===module)(async()=>{
 const [mode,tag]=process.argv.slice(2);assert(['inventory','tabs','suite','search','forms','child','foreground','idle','activity','gallery','interaction','drawing','graphics','cards','dates','controls','confirmation','menus'].includes(mode),'Usage: android-benchmark.cjs inventory|suite|tabs|search|forms|child|foreground|idle|activity|gallery|interaction|drawing|graphics|cards|dates|controls|confirmation|menus [tag]');
 const build=verifyQA();activeBuild=build;console.log(build);
 if(mode==='inventory'){console.log(tree().filter(n=>n.clickable==='true').map(n=>({label:n['content-desc'],text:n.text,id:n['resource-id'],bounds:n.bounds})));return;}
 assert(/^[a-z0-9-]+$/.test(tag||''));fs.mkdirSync(path.join(folder,tag),{recursive:true});
 fs.writeFileSync(path.join(folder,tag,'build.json'),JSON.stringify(build));
 fs.writeFileSync(path.join(folder,tag,'ready.json'),JSON.stringify({waitingForEmulatorForeground:true}));
 await until(()=>fs.existsSync(path.join(folder,tag,'go')),120000);
 if(mode==='suite'){
  device('shell','am','force-stop','com.babybookplus');
  await section(tag,'cold',async()=>{const launch=device('shell','am','start','-W','-n','com.babybookplus/.MainActivity');fs.writeFileSync(path.join(folder,tag+'-cold','launch.txt'),launch);await wait(30000);});
  for(const [name,run] of Object.entries({tabs,search,forms,child,foreground})){
   fs.appendFileSync(path.join(folder,tag,'progress.jsonl'),JSON.stringify({section:name,started:new Date().toISOString()})+'\n');
   await section(tag,name,run);
  }
 }else {
  if(mode==='interaction')device('shell','am','force-stop','com.babybookplus');
  await section(tag,mode,{tabs,search,forms,child,foreground,idle,activity,gallery,interaction,drawing,graphics,cards,...extraScenarios}[mode]);
 }
 await wait(11000);
 fs.writeFileSync(path.join(folder,tag,'all-js.json'),JSON.stringify(logs()));
 fs.writeFileSync(path.join(folder,tag,'complete.json'),JSON.stringify({completed:new Date().toISOString()}));
})().catch(error=>{console.error(error);process.exitCode=1;});
module.exports={nodes,bounds,resumedActivity,verifyQA,tree,tap,tapNode,scroll,dragGrabber};
