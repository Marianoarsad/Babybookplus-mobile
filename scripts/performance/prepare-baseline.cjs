const fs=require('node:fs'),path=require('node:path');
const {parse}=require('@babel/parser'),traverse=require('@babel/traverse').default,generate=require('@babel/generator').default;
const root=path.resolve(__dirname,'../..'),folder=path.join(__dirname,'baseline');fs.mkdirSync(folder,{recursive:true});
for(const name of ['AllActivity','Search']){
    const original=path.join(root,'src/components',name+'.js');
    const ast=parse(fs.readFileSync(path.join(root,'.cache/performance/current-pass',name+'.before.js'),'utf8'),{sourceType:'module',plugins:['jsx']});
    const adjust=node=>{if(node.value.startsWith('.'))node.value=path.relative(folder,path.resolve(path.dirname(original),node.value)).replaceAll('\\','/');};
    traverse(ast,{ImportDeclaration(p){adjust(p.node.source);},CallExpression(p){if(p.node.callee.name==='require'&&p.node.arguments[0]?.type==='StringLiteral')adjust(p.node.arguments[0]);}});
    fs.writeFileSync(path.join(folder,name+'.js'),generate(ast).code);
}
for(const relative of require('./config.cjs').baselineSources){
    const original=path.join(root,relative),output=path.join(folder,'original',relative);
    fs.mkdirSync(path.dirname(output),{recursive:true});
    const ast=parse(fs.readFileSync(path.join(root,'.cache/performance/comparator-baseline',relative),'utf8'),{sourceType:'unambiguous',plugins:['jsx']});
    const adjust=node=>{if(node.value.startsWith('.'))node.value=path.relative(path.dirname(output),path.resolve(path.dirname(original),node.value)).replaceAll('\\','/');};
    traverse(ast,{ImportDeclaration(p){adjust(p.node.source);},CallExpression(p){if(p.node.callee.name==='require'&&p.node.arguments[0]?.type==='StringLiteral')adjust(p.node.arguments[0]);}});
    fs.writeFileSync(output,generate(ast).code);
}
