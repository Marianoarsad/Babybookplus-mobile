const {createFixture}=require('../scripts/performance/fixture.cjs');
test('nutrition fixture follows the real adapter contract and populates measured volume',()=>{
    const {nutritionToApp}=require('../src/utils/adapters');
    const row=createFixture(20).response('/api/children/fixture-a/nutrition')[0];
    expect(nutritionToApp(row)).toMatchObject({milkType:'Formula',feedMethod:'bottle',quantity:120,unit:'mL'});
});
test.each([0,20,7500])('fixture contains exactly two isolated %i-row children', count=>{
    const f=createFixture(count);expect(f.totalRows).toBe(count*2);
    for(const child of f.children){let total=0;for(const resource of ['growth','nutrition','vaccinations','checkups','medical-history','milestones','memories','calendar-events']){
        const rows=f.response(`/api/children/${child.id}/${resource}`);total+=rows.length;expect(rows.every(r=>r.child_id===child.id)).toBe(true);
    }expect(total).toBe(count);}
});
test('QA rejects writes and unknown endpoints and only simulates notification sync',()=>{
    const f=createFixture(20);
    expect(()=>f.response('/api/children/fixture-a/growth','POST')).toThrow('rejects mutations');
    expect(()=>f.response('/api/children/real-child/growth')).toThrow('unknown endpoint');
    expect(()=>f.response('/api/auth/login','POST')).toThrow();
    expect(f.response('/api/children/fixture-a/notifications/sync','POST')).toEqual({ok:true});
});
test('QA resolver replaces persistent stores and notifications only under explicit config',()=>{
    const path=require('path'),root=path.resolve(__dirname,'..');
    const configure=require('../scripts/performance/config.cjs');
    const config=configure({resolver:{},transformer:{}},root);
    const ctx={resolveRequest:(_,name)=>({type:'sourceFile',filePath:path.join(root,name)})};
    const read=name=>config.resolver.resolveRequest(ctx,name,'android').filePath.replaceAll('\\','/');
    expect(read('expo-secure-store')).toContain('scripts/performance/storage.js');
    expect(read('@react-native-async-storage/async-storage')).toContain('scripts/performance/storage.js');
    expect(read('src/utils/notifications.js')).toContain('scripts/performance/notifications.js');
    expect(read('src/App.js')).toContain('src/App.js');
    expect(read('src/utils/storageAdapter.js')).toContain('src/utils/storageAdapter.js');
    expect(config.resolver.resolveRequest(ctx,'src/utils/storageAdapter.js','web').filePath.replaceAll('\\','/')).toContain('scripts/performance/web-storage.js');
    const normal=require('fs').readFileSync(path.join(root,'index.js'),'utf8');expect(normal).not.toContain('performance/entry');
});
