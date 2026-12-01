// Production presentation and clock effects with fictional confirmed records; no API or storage writes.
const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),{transformSync}=require("@babel/core");
const root=path.resolve(__dirname,"../..");
const compile=source=>transformSync(source,{babelrc:false,configFile:false,plugins:["@babel/plugin-transform-react-jsx","@babel/plugin-transform-modules-commonjs"]}).code;
function pure(file){const target=path.resolve(root,file);if(/\.(cjs|json)$/.test(target))return require(target);const m={exports:{}};new Function("module","exports",compile(fs.readFileSync(target,"utf8")))(m,m.exports);return m.exports;}
const theme=pure("theme.js"),{activeSharesAt,shareExpiryText}=pure("utils/activeShares.js");
let colors=theme.PALETTES.neutral;const platform={OS:"web",Version:35};
const react={createElement:(type,props,...children)=>({type,props:{...props,children:children.flat(Infinity).filter(v=>v!=null&&v!==false)}}),useId:()=>":share-test:"};
const imports={react:{__esModule:true,default:react,...react},"react-native":{View:"View",Text:"Text",Pressable:"Pressable",Image:"Image",Platform:platform,StyleSheet:{absoluteFill:{position:"absolute"}}},"@expo/vector-icons":{Ionicons:"Icon"},"react-native-svg":{__esModule:true,default:"Svg",Defs:"Defs",LinearGradient:"LinearGradient",Rect:"Rect",Stop:"Stop"},"../../context/ThemeContext":{useTheme:()=>({colors})},"../../theme":theme,"../../utils/activeShares":{shareExpiryText},"./Gradient":{__esModule:true,default:"Gradient"},"../../assets/header/qr-blue.png":"qr-blue.png"};
function load(file){const m={exports:{}};new Function("require","module","exports",compile(fs.readFileSync(path.join(__dirname,file),"utf8")))(name=>{assert(name in imports,`Unexpected dependency ${name}`);return imports[name]},m,m.exports);return m.exports.default;}
const Surface=load("NeumorphicInsetSurface.js");imports["./NeumorphicInsetSurface"]={__esModule:true,default:Surface};const Item=load("ActiveShareCodeItem.js");
const nodes=tree=>tree&&typeof tree==="object"?[tree,...(tree.props.children||[]).flatMap(nodes)]:[],text=tree=>tree&&typeof tree==="object"?(tree.props.children||[]).map(text).join(" "):String(tree??"");
const now=Date.parse("2026-10-26T00:00:00Z"),expires=new Date(now+9*3600000).toISOString();
const shares=[{id:1,status:"active",expiration_date:expires},{id:2,status:"active",expiration_date:new Date(now+1000).toISOString()},{id:3,status:"revoked",expiration_date:expires},{id:4,status:"expired",expiration_date:expires},{id:5,status:"active",expiration_date:"invalid"},{id:6,status:"active",expiration_date:new Date(now).toISOString()},null];
const original=JSON.stringify(shares);assert.deepEqual(activeSharesAt(shares,now).map(s=>s.id),[2,1]);assert.deepEqual(activeSharesAt(shares,now+1000).map(s=>s.id),[1]);assert.equal(activeSharesAt(shares,now+9*3600000).length,0);assert.equal(JSON.stringify(shares),original);assert.equal(shareExpiryText(expires,now),"in 9 h");assert.equal(shareExpiryText(new Date(now+100).toISOString(),now),"in 1 min");assert.equal(shareExpiryText("bad",now),null);
for(const palettes of [theme.PALETTES,theme.DARK_PALETTES])for(const name of ["boy","girl","neutral"]){colors=palettes[name];for(const count of [1,3,1000]){let opened=0;const tree=Item({count,expiresAt:expires,now,onPress:()=>opened++});assert(text(tree).includes(`${count} active share code${count===1?"":"s"}`));assert.equal(text(tree).includes("Expires in"),count===1);assert.equal(text(tree).includes("Next code expires in"),count>1);tree.props.onPress();assert.equal(opened,1);assert.equal(tree.props.accessibilityRole,"button");assert.equal(tree.props.style({focused:true}).outlineStyle,"solid");const inset=nodes(tree).find(n=>n.type===Surface),surface=Surface(inset.props);assert.equal(surface.props.style[0].backgroundColor,colors.infoCallout.surface);assert.equal(surface.props.style[0].boxShadow,colors.infoCallout.insetShadow);assert.equal(surface.props.style[0].borderRadius,colors.infoCallout.radius);assert.equal(inset.props.style.minHeight,80);assert(nodes(tree).some(n=>n.type==="Image"&&n.props.source==="qr-blue.png"));assert(nodes(tree).some(n=>n.props.name==="checkmark"));assert(!nodes(tree).filter(n=>n.type==="Text").some(n=>n.props.numberOfLines));}}
platform.OS="android";platform.Version=28;assert(nodes(Surface({})).some(n=>n.type==="Svg"));platform.OS="web";
const store=require("../../utils/recordStore.cjs");store.reset();store.confirm(1,"shares",shares[0],1);store.confirm(2,"shares",shares[1],2);assert.equal(activeSharesAt(store.getConfirmed(1,"shares"),now).length,1);store.confirm(1,"shares",{...shares[0],status:"revoked"},1);assert.equal(activeSharesAt(store.getConfirmed(1,"shares"),now).length,0);assert.equal(activeSharesAt(store.getConfirmed(2,"shares"),now).length,1);store.reset();
// Exercise the actual Home timer bodies without mounting unrelated Home cards.
const source=fs.readFileSync(path.join(root,"components/Dashboard.js"),"utf8"),ast=require("@babel/parser").parse(source,{sourceType:"module",plugins:["jsx"]});
const walk=node=>!node||typeof node!=="object"?[]:[node,...Object.values(node).flatMap(value=>Array.isArray(value)?value.flatMap(walk):walk(value))];
const effects=walk(ast).filter(n=>n.type==="CallExpression"&&n.callee.name==="useEffect");
const expiryEffect=effects.find(n=>source.slice(n.start,n.end).includes("const timer = setTimeout")),clockEffect=effects.find(n=>source.slice(n.start,n.end).includes("const updateDay"));
const originalNow=Date.now;let fakeNow=now,selectedNow=now,dayChanges=0,listener,removed=false,sequence=0;const timers=new Map();Date.now=()=>fakeNow;
const setTimer=(fn,delay)=>{const id=++sequence;timers.set(id,{fn,delay});return id},clearTimer=id=>timers.delete(id);
function effect(node,soonest){return new Function("soonestShare","profile","shareNow","setShareNow","setToday","todayLocal","setTimeout","clearTimeout","setInterval","clearInterval","AppState","return ("+source.slice(node.arguments[0].start,node.arguments[0].end)+")")(
 soonest,{id:1},selectedNow,value=>selectedNow=value,()=>dayChanges++,()=>"2026-10-26",setTimer,clearTimer,setTimer,clearTimer,{addEventListener:(_,fn)=>{listener=fn;return{remove(){removed=true}}}})();}
try{
 const declarations=walk(ast).filter(n=>n.type==="VariableDeclarator");
 const currentTime=declarations.find(n=>n.id.name==="shareTime"),active=declarations.find(n=>n.id.name==="activeShares");
 fakeNow=now+1001;
 const delayedRead=new Function("activeSharesAt","shares","shareNow","const shareTime="+source.slice(currentTime.init.start,currentTime.init.end)+";return "+source.slice(active.init.start,active.init.end))(activeSharesAt,shares,now);
 assert.deepEqual(delayedRead.map(row=>row.id),[1],"Newly received records are checked against current time, not the last minute tick");
 fakeNow=now;
 assert.equal(effect(expiryEffect,null),undefined);let cleanup=effect(expiryEffect,shares[1]);const job=[...timers.values()][0];assert.equal(job.delay,1001);fakeNow+=1001;job.fn();assert.equal(activeSharesAt(shares,selectedNow).length,1);cleanup();assert.equal(timers.size,0);cleanup=effect(clockEffect);assert.equal([...timers.values()][0].delay,60000);fakeNow+=60000;[...timers.values()][0].fn();assert.equal(selectedNow,fakeNow);assert.equal(dayChanges,1);fakeNow+=1000;listener("active");assert.equal(selectedNow,fakeNow);cleanup();assert.equal(timers.size,0);assert(removed)}finally{Date.now=originalNow;}
const visibility = walk(ast).find(node => node.type === "ConditionalExpression"
    && node.consequent.type === "JSXElement"
    && node.consequent.openingElement.name.name === "ActiveShareCodeItem");
assert.equal(visibility.alternate.type, "NullLiteral");
const shouldRender = new Function("soonestShare", "return Boolean(" + source.slice(visibility.test.start, visibility.test.end) + ")");
const visibleWith = (rows, time) => shouldRender(activeSharesAt(rows, time)[0] || null);
assert.equal(visibleWith([], now), false, "No confirmed shares means no Home card");
assert.equal(visibleWith(shares, now), true);
assert.equal(visibleWith(shares, now + 1000), true, "A second active share keeps the card visible");
assert.equal(visibleWith(shares, now + 9 * 3600000), false, "The last expiry hides the card");
assert.equal(visibleWith(shares.filter(row => row?.status === "revoked"), now), false);
const element=walk(ast).find(n=>n.type==="JSXElement"&&n.openingElement.name.name==="ActiveShareCodeItem"),press=element.openingElement.attributes.find(n=>n.name?.name==="onPress").value.expression;
let destination;new Function("nav","return ("+source.slice(press.start,press.end)+")")((...args)=>destination=args)();assert.deepEqual(destination,["share",null,{section:"activeRecentShares"}]);assert(source.includes('useConfirmedRecords(profile.id, "shares")'));
console.log("Active share item passed: six themes, shared inset/fallback material, QR artwork, Home visibility, singular/plural and next expiry, expired/revoked exclusions, confirmed-store updates/child isolation, exact-boundary and foreground clocks, cleanup and existing navigation.");
