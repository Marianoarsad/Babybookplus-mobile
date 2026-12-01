// Desktop CPU diagnostic only. No app, API, database, or native performance claim.
const assert = require('node:assert/strict');
const {performance} = require('node:perf_hooks');
const {prepareSearch, matchSearch} = require('../src/utils/searchIndex.cjs');
const finish = iterator => {let next; do {next=iterator.next();}while(!next.done); return next.value;};
const queries=['m','mi','mil','milk','mm','mmr'];
const median = samples => samples.sort((a,b)=>a-b)[Math.floor(samples.length/2)];
for(const count of [20,1000,15000]) {
    const items=Array.from({length:count},(_,id)=>({id,date:`2026-01-${String(id%28+1).padStart(2,'0')}`,searchText:id%3?'Milk formula record':'Vaccine MMR record'}));
    const before=query=>items.filter(item=>item.searchText.toLowerCase().includes(query)).sort((a,b)=>String(b.date||'').localeCompare(String(a.date||'')));
    const index=finish(prepareSearch(items));
    for(const query of queries) assert.deepEqual(finish(matchSearch(index,query)),before(query));
    const beforeSamples=[],afterSamples=[],prepareSamples=[];
    for(let run=0;run<6;run++) {
        let start=performance.now();const prepared=finish(prepareSearch(items));const prep=performance.now()-start;
        start=performance.now();queries.forEach(before);const old=performance.now()-start;
        start=performance.now();queries.forEach(query=>finish(matchSearch(prepared,query)));const current=performance.now()-start;
        if(run){prepareSamples.push(prep);beforeSamples.push(old);afterSamples.push(current);}
    }
    console.log(JSON.stringify({kind:'desktop-cpu-only',count,samples:5,queries:queries.length,prepareMedianMs:median(prepareSamples),beforeQueryMedianMs:median(beforeSamples),afterQueryMedianMs:median(afterSamples)}));
}
