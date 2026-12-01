const {nodes,bounds,resumedActivity}=require('../scripts/performance/android-benchmark.cjs');
test('native accessibility parser preserves nested nodes and validates actual bounds',()=>{
 const rows=nodes('<hierarchy><node package="com.babybookplus" bounds="[0,0][1080,2400]"><node content-desc="Home" clickable="true" bounds="[46,2031][240,2230]"/><node text="Fixture &amp; child" bounds="[0,0][1,1]"/></node></hierarchy>');
 expect(rows).toHaveLength(3);expect(rows[1]['content-desc']).toBe('Home');expect(rows[2].text).toBe('Fixture & child');expect(bounds(rows[1])).toEqual([46,2031,240,2230]);
 expect(()=>bounds({bounds:'[5,5][2,2]'})).toThrow('Invalid native bounds');expect(()=>bounds({bounds:'bad'})).toThrow();
});
test('activity focus recognizes Android 30 and 35 and rejects missing evidence',()=>{
 expect(resumedActivity('  mResumedActivity: ActivityRecord{ com.babybookplus/.MainActivity }')).toContain('com.babybookplus');
 expect(resumedActivity('    topResumedActivity=ActivityRecord{ com.babybookplus/.MainActivity }')).toContain('com.babybookplus');
 expect(resumedActivity('  ResumedActivity: ActivityRecord{ com.google.android.apps.launcher/.Launcher }')).toContain('launcher');
 expect(()=>resumedActivity('No resumed activity field')).toThrow('Unsupported');
});
