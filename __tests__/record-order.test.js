const store=require('../src/utils/recordStore.cjs');
const {createFixture}=require('../scripts/performance/fixture.cjs');

test('publication preserves complete date/time/id ordering without mutating fetched history',()=>{
    const fixture=createFixture(7500);
    for(const [resource,field] of Object.entries({growth:'date_recorded',nutrition:'entry_date',milestones:'date_recorded',memories:'date_recorded',shares:'generate_date','access-log':'access_date'})) {
        store.reset();
        const source=['shares','access-log'].includes(resource)
            ? Array.from({length:500},(_,id)=>({id,[field]:['','2026-01-01','2025-12-31','é','E'][id%5],entry_time:id%2?'09:00':'10:00'}))
            : fixture.response(`/api/children/fixture-a/${resource}`);
        const originalIds=source.map(row=>row.id);
        const expected=source.slice().sort((a,b)=>String(b[field]||'').localeCompare(String(a[field]||''))
            || String(b.entry_time||b.given_time||'').localeCompare(String(a.entry_time||a.given_time||''))
            || (Number(b.id)-Number(a.id)||0));
        store.acceptFetch('fixture-a',resource,source,store.startFetch('fixture-a',resource));
        expect(store.getRows('fixture-a',resource)).toEqual(expected);
        expect(source.map(row=>row.id)).toEqual(originalIds);
        expect(store.getRows('fixture-a',resource).every(row=>source.includes(row))).toBe(true);
    }
});
test('read-only publications preserve the empty operation snapshot while writes still publish and lock',()=>{
    store.reset();const empty=store.getOperations();let notifications=0;
    const unsubscribe=store.subscribe(()=>notifications++);
    try {
        store.acceptFetch('a','growth',[],store.startFetch('a','growth'));
        store.acceptFetch('b','nutrition',[],store.startFetch('b','nutrition'));
        expect(store.getOperations()).toBe(empty);expect(notifications).toBe(2);
        const op=store.begin({child:'a',resource:'growth',type:'create',body:{weight:10},entity:'fixture'});
        const saving=store.getOperations();expect(saving).not.toBe(empty);expect(store.isLocked('a','growth','fixture')).toBe(true);
        store.update(op,{status:'uncertain'});expect(store.getOperations()).not.toBe(saving);expect(store.isLocked('a','growth','fixture')).toBe(true);
        store.finish(op,{id:1,weight:10});expect(store.getOperations()).toBe(empty);expect(store.isLocked('a','growth','fixture')).toBe(false);
    } finally {unsubscribe();store.reset();}
});
