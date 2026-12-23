// Verify literal source dependencies of production code in src/ (test files beside the code are skipped). Computed imports and runtime file loading need separate review.
import fs from "node:fs";
import path from "node:path";
import ts from "typescript";
const root=process.cwd();
const opts=ts.parseJsonConfigFileContent(ts.readConfigFile('tsconfig.json',ts.sys.readFile).config,ts.sys,root).options;
const files=[];function walk(dir){for(const e of fs.readdirSync(dir,{withFileTypes:true})){const p=dir+'/'+e.name;if(e.isDirectory()&&!['generated','node_modules'].includes(e.name))walk(p);else if(e.isFile()&&/\.[jt]sx?$/.test(p)&&!/\.test\.[jt]sx?$/.test(p))files.push(p)}}walk('src');
let graph={},violations=[],cycles=[],clientRoots=[],unresolved=[];let importCount=0;
for(const f of files){const text=fs.readFileSync(f,'utf8'),sf=ts.createSourceFile(f,text,ts.ScriptTarget.Latest,true);graph[f]=[];if(sf.statements.some(n=>ts.isExpressionStatement(n)&&ts.isStringLiteral(n.expression)&&n.expression.text==='use client'))clientRoots.push(f);
function visit(n){let spec,typeOnly=false;if(ts.isImportDeclaration(n)||ts.isExportDeclaration(n)){spec=n.moduleSpecifier?.text;typeOnly=n.importClause?.isTypeOnly||n.isTypeOnly;if(ts.isImportDeclaration(n)&&n.importClause?.namedBindings&&ts.isNamedImports(n.importClause.namedBindings)&&!n.importClause.name&&n.importClause.namedBindings.elements.every(x=>x.isTypeOnly))typeOnly=true;}
if(ts.isCallExpression(n)&&n.expression.kind===ts.SyntaxKind.ImportKeyword&&ts.isStringLiteral(n.arguments[0]))spec=n.arguments[0].text;
if(spec){importCount++;const r=ts.resolveModuleName(spec,path.join(root,f),opts,ts.sys).resolvedModule;if(r){const target=path.relative(root,r.resolvedFileName);if(!typeOnly&&!target.includes('node_modules/'))graph[f].push(target);if(['scripts/','tests/','e2e/'].some(prefix=>target.startsWith(prefix)))violations.push({from:f,to:target,reason:'production imports dev tooling'});if(f.startsWith('src/services/')&&target.startsWith('src/features/'))violations.push({from:f,to:target,reason:'service imports feature'});
const roleA=f.match(/^src\/features\/e-learning\/(student|faculty|hod|dapu|shared)\//)?.[1],roleB=target.match(/^src\/features\/e-learning\/(student|faculty|hod|dapu)\//)?.[1];if(!typeOnly&&roleA&&roleB&&roleA!==roleB)violations.push({from:f,to:target,reason:'cross-role dependency'});
}else if(spec.startsWith('@/')||spec.startsWith('.')){if(!/\.(css|svg|png|jpg|jpeg|webp|ico)$/.test(spec))unresolved.push({from:f,specifier:spec})}}ts.forEachChild(n,visit)}visit(sf)}
let state={},stack=[];function dfs(f){if(state[f]===1){cycles.push(stack.slice(stack.indexOf(f)).concat(f));return}if(state[f]===2)return;state[f]=1;stack.push(f);for(const d of graph[f]||[])dfs(d);stack.pop();state[f]=2}for(const f of files)dfs(f);
// Phase 2: files still on the unscoped E-Learning client. The list may only shrink (step 17 deletes it): no new entries,
// no entries for files that are gone or no longer use the client. The starting list stays at its original 83 files.
const access=JSON.parse(fs.readFileSync('scripts/architecture/elearning-access.json','utf8')),START_COUNT=83,atStart=new Set(access.notYetScopedAtStart);
if(atStart.size!==START_COUNT)violations.push({from:'scripts/architecture/elearning-access.json',reason:`notYetScopedAtStart must keep its original ${START_COUNT} files`});
for(const f of Object.keys(access.queueFiles??{}))if(!fs.existsSync(f))violations.push({from:f,reason:'listed in queueFiles but the file is gone: remove it from the list'});
for(const f of access.notYetScoped){if(!atStart.has(f))violations.push({from:f,reason:'added to notYetScoped: the list may only shrink'});else if(!fs.existsSync(f))violations.push({from:f,reason:'listed in notYetScoped but the file is gone: remove it from the list'});else if(!/^import\s+\{[^}]*\}\s+from\s+"[^"]*lib\/database\/elearning"/m.test(fs.readFileSync(f,'utf8')))violations.push({from:f,reason:'no longer uses the unscoped E-Learning client: remove it from notYetScoped'})}
const result={sourceFiles:files.length,importCount,clientRoots:clientRoots.length,violations,unresolved,cycles};
fs.mkdirSync('.local/architecture',{recursive:true});
fs.writeFileSync('.local/architecture/current-import-graph.json',JSON.stringify(graph,null,2)+'\n');
fs.writeFileSync('.local/architecture/current-dependency-verification.json',JSON.stringify(result,null,2)+'\n');
console.log(JSON.stringify(result,null,2));
if(violations.length||unresolved.length||cycles.length)process.exitCode=1;
