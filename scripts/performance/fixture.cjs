const CHILDREN = [
    {id:'fixture-a',first_name:'Alex',last_name:'Fixture',date_of_birth:'2024-01-01',sex:'Male',birth_weight:3.2,birth_length:50},
    {id:'fixture-b',first_name:'Sam',last_name:'Fixture',date_of_birth:'2024-02-01',sex:'Female',birth_weight:3.1,birth_length:49},
];
function createFixture(count = 15000) {
    const data = new Map();
    const resources = ['growth','nutrition','vaccinations','checkups','medical-history','milestones','memories','calendar-events'];
    for(const child of CHILDREN) {
        const lists = Object.fromEntries(resources.map(key => [key, []]));
        for(let i=0;i<count;i++) {
            const date = new Date(Date.UTC(2026,10,8)-(Math.floor(i/8)*37%1000)*86400000).toISOString().slice(0,10);
            const base = {id:i+1,child_id:child.id,date_recorded:date};
            const key = resources[i%resources.length];
            const row = key==='growth' ? {...base,weight:10+i%10/10,height:75+i%10,head_circumference:45,measured_at:'Home'}
                : key==='nutrition' ? {...base,entry_type:'milk',entry_date:date,entry_time:'10:30',milk_type:'Formula',feed_method:'bottle',quantity:120,unit:'mL'}
                : key==='vaccinations' ? {...base,vaccine_name:'Fixture MMR',visit_name:'Routine',due_date:date,date_given:date,status:'completed',notes:'Synthetic vaccine record'}
                : key==='checkups' ? {...base,title:'Fixture wellness visit',checkup_date:date,doctor_name:'Fixture clinician'}
                : key==='medical-history' ? {...base,category:'Illness',title:'Fixture recovered illness',start_date:date,resolved_date:date,resolved:true}
                : key==='milestones' ? {...base,title:'Fixture milestone',description:'Synthetic development record',is_completed:true,development_category:'motor'}
                : key==='memories' ? {...base,caption:'Fixture memory',notes:'Synthetic memory record',photo_url:null}
                : {...base,title:'Fixture calendar event',event_date:date,event_time:'09:00',description:'Synthetic calendar event'};
            lists[key].push(row);
        }
        data.set(child.id,lists);
    }
    function response(path, method='GET') {
        const url=new URL(path,'https://fixture.invalid');
        if(url.pathname==='/api/auth/me' && method==='GET') return {user:{id:'fixture-parent',fullName:'Fixture Parent',email:'fixture@example.invalid',consentAccepted:true,relationship:'guardian',consentReviewDue:false}};
        if(url.pathname==='/api/health') return {ok:true,service:'fixture-api'};
        if(url.pathname==='/api/children' && method==='GET') return CHILDREN;
        if(url.pathname==='/api/children/vaccine-catalogue') return [];
        const match=url.pathname.match(/^\/api\/children\/([^/]+)\/(.+)$/);
        if(!match || !data.has(match[1])) throw Error('Fixture rejects unknown endpoint');
        const resource=match[2];
        if(resource==='notifications/sync' && method==='POST') return {ok:true};
        if(method!=='GET') throw Error('Fixture rejects mutations');
        if(resource==='notifications') return {rows:[],unreadCount:0,total:0,nextCursor:null};
        if(resource==='access-log/unseen') return {rows:[],count:0};
        if(resource in data.get(match[1])) return data.get(match[1])[resource];
        if(['reminders','attachments','shares','access-log','medication-doses','calendar-plan-statuses'].includes(resource)) return [];
        throw Error('Fixture rejects unknown resource');
    }
    return {response,children:CHILDREN,totalRows:count*CHILDREN.length};
}
module.exports={createFixture};
