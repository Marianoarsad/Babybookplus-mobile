const transformer=require('@expo/metro-config/babel-transformer');
const {parse}=require('@babel/parser'),traverse=require('@babel/traverse').default,generate=require('@babel/generator').default;
function profileComponents(source,filename) {
    filename=filename.replaceAll('\\','/');
    if(/src\/utils\/useNotificationInbox\.js$/.test(filename))
        return source.replace(/\bsetState\(/g,'(global.__bbPerf.mark("inbox-publish"), setState)(');
    if(!/src\/App\.js$/.test(filename))return source;
    const names=new Set(['MainAppShell','Dashboard','Health','Growth','NutritionTracker','CalendarView','Search','TabBar','GlassFab','GlassHeaderButton','NotificationMenu']);
    const ast=parse(source,{sourceType:'module',plugins:['jsx']});
    traverse(ast,{JSXElement(p){
        const name=p.node.openingElement.name;if(name.type!=='JSXIdentifier'||!names.has(name.name))return;
        const wrapper=parse(`<React.Profiler id="${name.name}" onRender={(id,phase,actualDuration,baseDuration,renderStart,commitTime)=>global.__bbPerf.metrics.commits.push({id,view:global.__bbPerf.metrics.view,phase,actualDuration,baseDuration,renderStart,commitTime,wall:Date.now()})}>{null}</React.Profiler>`,{sourceType:'module',plugins:['jsx']}).program.body[0].expression;
        wrapper.children=[p.node];p.replaceWith(wrapper);p.skip();
    }});
    return generate(ast).code;
}
module.exports={...transformer, getCacheKey:()=>transformer.getCacheKey()+'babybook-perf-5',
    transform(args) {
        if(/(^|\/)src\/App\.js$/.test(args.filename.replaceAll('\\','/'))) {
            args={...args,src:args.src.replace('const changeView = (view, tab = null, payload = null) => {',
                'const changeView = (view, tab = null, payload = null) => { global.__bbPerf.mark("navigate", view);')
                .replace('const [currentView, setCurrentView] = useState("dashboard");',
                'const [currentView, setCurrentView] = useState(global.__bbPerf.initialView); useLayoutEffect(() => { global.__bbPerf.mark("view-commit", currentView); requestAnimationFrame(() => requestAnimationFrame(() => global.__bbPerf.mark("js-frame-opportunity", currentView))); }, [currentView]);')
                .replace('setLoadingReady(ready &&', 'if(ready) global.__bbPerf.mark("startup-ready"); setLoadingReady(ready &&')};
        }
        if(/(?:src\/components|scripts\/performance\/baseline)\/Search\.js$/.test(args.filename.replaceAll('\\','/'))) {
            const ast=parse(args.src,{sourceType:'module',plugins:['jsx']});
            traverse(ast,{FunctionDeclaration(p){if(p.node.id?.name!=='Search')return;
                const index=p.node.body.body.findLastIndex(node=>node.type==='ReturnStatement');
                if(index<0)throw Error('Missing Search return for QA timing');
                const hook=parse('React.useLayoutEffect(() => { if(query.trim() && (typeof completeIndex === "undefined" || completeIndex) && (typeof searching === "undefined" || !searching)) global.__bbPerf.mark("search-results-commit", {length:query.trim().length,count:results.length}); }, [query,results,typeof completeIndex === "undefined" ? true : completeIndex,typeof searching === "undefined" ? false : searching]);',{sourceType:'module'}).program.body[0];
                p.node.body.body.splice(index,0,hook);
            }});
            args={...args,src:generate(ast).code};
        }
        if(/(^|\/)src\/components\/Dashboard\.js$/.test(args.filename.replaceAll('\\','/'))) {
            args={...args,src:args.src.replace('return results.filter((result) => result.status === "rejected")',
                'global.__bbPerf.mark("home-reads-complete"); return results.filter((result) => result.status === "rejected")')};
        }
        if(process.env.EXPO_PUBLIC_PERF_REACT_PROFILE==='1')args={...args,src:profileComponents(args.src,args.filename)};
        return transformer.transform(args);
    }
};
module.exports.profileComponents=profileComponents;
