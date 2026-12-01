const path = require('node:path');
const baselineSources=['src/utils/recordStore.cjs','src/components/common/RecordSummaries.js','src/utils/babyProfile.js','src/components/GrowthChart.js','src/components/CalendarView.js','src/utils/memoryGallery.js','src/utils/immunizationSummary.js','src/utils/feedingStats.js','src/utils/dates.js','src/utils/search.js'];
module.exports = (config, root) => {
    const phase=process.env.BABYBOOK_PERFORMANCE_PHASE || 'candidate';
    const profiling=process.env.EXPO_PUBLIC_PERF_REACT_PROFILE==='1';
    const original=config.resolver.resolveRequest;
    const mocks = {
        '@react-native-async-storage/async-storage':'storage.js',
        'expo-secure-store':'storage.js',
    };
    config.transformer.babelTransformerPath=path.join(root,'scripts/performance/transformer.cjs');
    config.cacheVersion=`performance-${phase}-${profiling}`;
    config.resolver.resolveRequest=(context,name,platform)=> {
        if(mocks[name]) return {type:'sourceFile',filePath:path.join(root,'scripts/performance',mocks[name])};
        const result=original ? original(context,name,platform) : context.resolveRequest(context,name,platform);
        if(result.type==='sourceFile') {
            if(profiling && /\/react-native\/Libraries\/Renderer\/implementations\/ReactFabric-prod\.js$/.test(result.filePath.replaceAll('\\','/')))
                return {type:'sourceFile',filePath:result.filePath.replace('ReactFabric-prod.js','ReactFabric-profiling.js')};
            const relative=path.relative(root,result.filePath).replaceAll('\\','/');
            if(platform==='web' && relative==='src/utils/storageAdapter.js') return {type:'sourceFile',filePath:path.join(root,'scripts/performance/web-storage.js')};
            if(relative==='App.tsx') return {type:'sourceFile',filePath:path.join(root,'scripts/performance/entry.js')};
            if(relative==='src/utils/notifications.js') return {type:'sourceFile',filePath:path.join(root,'scripts/performance/notifications.js')};
            if(phase==='baseline' && ['src/components/AllActivity.js','src/components/Search.js'].includes(relative))
                return {type:'sourceFile',filePath:path.join(root,'scripts/performance/baseline',path.basename(result.filePath))};
            if(phase==='baseline' && baselineSources.includes(relative))
                return {type:'sourceFile',filePath:path.join(root,'scripts/performance/baseline/original',relative)};
        }
        return result;
    };
    return config;
};
module.exports.baselineSources=baselineSources;
