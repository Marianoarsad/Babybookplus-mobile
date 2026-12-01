const {immunizationSummary,vaccinationInfo}=require('../src/utils/immunizationSummary');
test('summary reuses month formatting and preserves legacy date labels, ordering and statuses',()=>{
    const rows=Array.from({length:24},(_,id)=>({id:String(id),vaccineName:'Fixture',dueDate:`2026-${String(id%12+1).padStart(2,'0')}-15`,
        isCompleted:id%2===0,completedDate:id%2===0?'2024-02-29':''}));
    rows.push({id:'unknown',dueDate:'',isCompleted:false},{id:'invalid',dueDate:'2026-02-30',isCompleted:true});
    const expected=rows.slice().sort((a,b)=>(a.dueDate||'9999').localeCompare(b.dueDate||'9999'))
        .map(row=>({...row,...vaccinationInfo(row,'2026-11-08')}));
    const formatter=jest.spyOn(Intl,'DateTimeFormat');
    try {expect(immunizationSummary(rows,'2026-11-08').records).toEqual(expected);expect(formatter).toHaveBeenCalledTimes(1);
        formatter.mockClear();expect(immunizationSummary([]).records).toEqual([]);expect(formatter).not.toHaveBeenCalled();
    } finally {formatter.mockRestore();}
});
