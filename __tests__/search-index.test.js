import React from 'react';
import renderer, {act} from 'react-test-renderer';
import useIndexedSearch from '../src/utils/useIndexedSearch';
const {prepareSearch, matchSearch, runSearchWork} = require('../src/utils/searchIndex.cjs');
const finish = iterator => {let next; do {next=iterator.next();} while(!next.done); return next.value;};
const fixtures = count => Array.from({length:count},(_,id)=>({id, date:id%5 ? '2026-01-02':'',searchText:id%3?'Milk formula':'Vaccine MMR'}));
test.each([0, 20, 15000])('complete stable results match the original algorithm for %i rows', count => {
    const rows=fixtures(count), original=JSON.stringify(rows), index=finish(prepareSearch(rows));
    for(const query of ['m','milk','mmr','missing']) {
        const expected=rows.filter(item=>item.searchText.toLowerCase().includes(query)).sort((a,b)=>String(b.date||'').localeCompare(String(a.date||'')));
        expect(finish(matchSearch(index,query))).toEqual(expected);
    }
    expect(JSON.stringify(rows)).toBe(original);
});
beforeEach(()=>jest.useFakeTimers());
afterEach(()=>{jest.clearAllTimers();jest.useRealTimers();});
test('canceling scheduled work cannot publish obsolete results',()=>{
    const done=jest.fn(), cancel=runSearchWork(prepareSearch(fixtures(15000)),done);
    cancel();jest.runAllTimers();expect(done).not.toHaveBeenCalled();
});
test('new queries and child data hide obsolete results, and unmount cancels work',async()=>{
    let state, tree;
    const work = require('../src/utils/searchIndex.cjs'), original = work.runSearchWork, cancellations = [];
    const scheduled = jest.spyOn(work, 'runSearchWork').mockImplementation((iterator, done) => {
        const cancel = jest.fn(original(iterator, done)); cancellations.push(cancel); return cancel;
    });
    const rows=fixtures(15000), other=[{id:'other',searchText:'Other child',date:''}];
    function Probe({items,query}){state=useIndexedSearch(items,query);return null;}
    await act(async()=>{tree=renderer.create(<Probe items={rows} query="milk"/>);});
    await act(async()=>{tree.update(<Probe items={rows} query="mmr"/>);});
    for(let i=0;i<4;i++)await act(async()=>jest.runAllTimers());
    expect(state.searching).toBe(false);expect(state.results.length).toBe(5000);
    expect(state.results.every(item=>item.searchText.includes('MMR'))).toBe(true);
    await act(async()=>tree.update(<Probe items={other} query="other"/>));
    expect(state.results).toEqual([]);
    for(let i=0;i<4;i++)await act(async()=>jest.runAllTimers());
    expect(state.results).toEqual(other);
    await act(async()=>tree.update(<Probe items={rows} query="milk"/>));
    await act(async()=>tree.unmount());
    expect(cancellations.length).toBeGreaterThan(0);
    cancellations.forEach(cancel => expect(cancel).toHaveBeenCalledTimes(1));
    scheduled.mockRestore();
});
