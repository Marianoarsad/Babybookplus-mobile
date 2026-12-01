const {compareRecordDates}=require('../src/utils/compareRecordDates.cjs');
const canonical=['2024-02-29','2026-01-01','2026-11-08','00:00','09:59','10:00','00:00:00','23:59:59',
    '2026-01-0109:00','2026-01-0110:00','2026-01-0109:00:00','2026-01-0110:00:00',
    '2026-01-01T09:00:00Z','2026-01-01T10:00:00Z','2026-01-01T09:00:00.000Z','2026-01-01T10:00:00.001Z'];
test.each(['en-US','ar','ja','th','sv','fil','en-US-u-kn-true'])('canonical ordering equals locale collation in %s', locale=>{
    const compare=new Intl.Collator(locale).compare;
    for(const a of canonical) for(const b of canonical.filter(b=>b.length===a.length))
        expect(Math.sign(compareRecordDates(a,b))).toBe(Math.sign(compare(a,b)));
});
test('mixed formats, missing dates, offsets and legacy text retain their original complete ordering',()=>{
    const values=[...canonical,'','9999','2026-01-01T09:00:00+08:00','2026-01-01T09:00:00.000+08:00','unknown','é','E','Not recorded','2026-1-1'];
    const rows=Array.from({length:2000},(_,id)=>({id,date:values[id%values.length]}));
    const expected=rows.slice().sort((a,b)=>b.date.localeCompare(a.date)||b.id-a.id);
    expect(rows.slice().sort((a,b)=>compareRecordDates(b.date,a.date)||b.id-a.id)).toEqual(expected);
});
test('canonical comparisons avoid native collation; legacy values still use it',()=>{
    const compare=jest.spyOn(String.prototype,'localeCompare');
    try {expect(compareRecordDates('2026-01-01','2026-01-02')).toBe(-1);expect(compare).not.toHaveBeenCalled();
        compareRecordDates('unknown','2026-01-01');expect(compare).toHaveBeenCalledTimes(1);
    } finally {compare.mockRestore();}
});
