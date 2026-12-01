const assert = require('node:assert/strict');
module.exports = function scenarios(ui, device, wait) {
 const visible = n => { try { ui.bounds(n); return n.package === 'com.babybookplus' && n.clickable === 'true' && n.enabled === 'true'; } catch { return false; } };
 const find = predicate => ui.tree().filter(visible).find(predicate);
 async function press(predicate, name) { const n=find(predicate);assert(n,'Missing '+name);ui.tapNode(n);await wait(900); }
 const label = text => press(n=>n['content-desc']===text,text);
 const id = suffix => press(n=>n['resource-id']?.endsWith(suffix),suffix);
 async function back() {device('shell','input','keyevent','KEYCODE_BACK');await wait(900);}
 async function dateWheels(repeats) {
  ui.tap('Home');ui.tap('Growth');await wait(2000);
  for(let i=0;i<repeats;i++) {
   await id('growth-date-trigger');
   if(!find(n=>n['resource-id']?.endsWith('growth-date-from')))await id('growth-date-custom-toggle');
   const original=find(n=>n['resource-id']?.endsWith('growth-date-from'))?.['content-desc'];assert(original);
   await id('growth-date-from');
   const tree=ui.tree(),day=tree.filter(visible).find(n=>/^Day \d+$/.test(n['content-desc']||''));assert(day,'Visible date-wheel day');
   const b=ui.bounds(day),cx=(b[0]+b[2])/2,cy=(b[1]+b[3])/2;
   const columns=tree.filter(n=>n.scrollable==='true'&&n.class==='android.widget.ScrollView').filter(n=>{try{const b=ui.bounds(n);return b[0]<=cx&&b[2]>=cx&&b[1]<=cy&&b[3]>=cy;}catch{return false;}}).sort((a,b)=>{const x=ui.bounds(a),y=ui.bounds(b);return (x[2]-x[0])*(x[3]-x[1])-(y[2]-y[0])*(y[3]-y[1]);});assert(columns.length);
   const [x1,y1,x2,y2]=ui.bounds(columns[0]),x=String(Math.round((x1+x2)/2));
   device('shell','input','swipe',x,String(Math.round(y1+(y2-y1)*.72)),x,String(Math.round(y1+(y2-y1)*.3)),'450');await wait(800);
   await label('Cancel');
   assert.equal(find(n=>n['resource-id']?.endsWith('growth-date-from'))?.['content-desc'],original,'Cancelled date draft escaped');
   await label('Close date filter');
  }
  ui.tap('Home');await wait(1500);
 }
 async function dates(){await dateWheels(3);}
 async function controls(){
  await dateWheels(1);ui.tap('Add a record');await wait(1000);ui.tap('Add Growth');await wait(1800);
  ui.dragGrabber(true);await wait(800);ui.dragGrabber(false);await wait(800);
  for(let i=0;i<3;i++){await press(n=>(n['content-desc']||'').startsWith('Measurement:'),'Measurement wheel');assert(ui.tree().some(n=>n['content-desc']==='Close picker'));await label('Cancel');}
  ui.tap('Back to Add a record');await wait(1000);ui.tap('Cancel');ui.tap('Home');await wait(1500);
 }
 async function confirmation(){
  ui.tap('Growth');await wait(2000);ui.tap('Gallery');await wait(2000);
  let record=find(n=>/^View Fixture /i.test(n['content-desc']||''));if(!record){ui.scroll();await wait(800);record=find(n=>/^View Fixture /i.test(n['content-desc']||''));}assert(record,'Visible fixture memory');ui.tapNode(record);await wait(1800);
  for(let i=0;i<3;i++){
   assert(!ui.tree().some(n=>n['resource-id']?.endsWith('delete-confirmation')),'Unexpected pending confirmation');
   await label('More record actions');
   await label('Delete');
   assert(ui.tree().some(n=>n['resource-id']?.endsWith('delete-confirmation')),'Missing confirmation panel');
   await label('Cancel');
   assert(!ui.tree().some(n=>n['resource-id']?.endsWith('delete-confirmation')),'Confirmation did not cancel');
  }
  ui.tap('Back');await wait(1200);ui.tap('Home');await wait(1500);
 }
 async function menus(){
  ui.tap('Home');await wait(1200);
  for(let i=0;i<3;i++){ui.tap('Alex Fixture');await wait(900);assert(find(n=>n['resource-id']?.endsWith('baby-picker-fixture-a')),'Current child option');await back();assert(ui.tree().some(n=>n['content-desc']==='Home'&&n.selected==='true'));}
  ui.tap('Growth');await wait(2000);
  for(let i=0;i<3;i++){await id('growth-date-trigger');await label('Close date filter');}
  ui.tap('Gallery');await wait(1800);
  for(let i=0;i<3;i++){await id('gallery-category-select');assert(ui.tree().some(n=>n['resource-id']?.endsWith('gallery-category-header')));await back();assert(find(n=>n['resource-id']?.endsWith('gallery-category-select')));}
  ui.tap('Home');await wait(1500);
 }
 return {dates,controls,confirmation,menus};
};
