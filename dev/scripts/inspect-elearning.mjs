// Read-only source inspection. Writes reference artifacts under documentation/features/e-learning/inspection.
// Run: node dev/scripts/inspect-elearning.mjs (does not connect to a database).
import fs from 'node:fs';
import path from 'node:path';
import ts from 'typescript';
import { execFileSync } from 'node:child_process';

const root = process.cwd();
const destination = 'documentation/features/e-learning/inspection';
const roots = ['src/services/e-learning', 'src/features/e-learning', 'src/app/api/e-learning',
  'src/services/auth/student-signup', 'src/services/auth/staff-signup', 'src/services/auth/signup-otp', 'src/app/api/signup', 'src/lib/course-materials',
  'src/lib/stewart', 'src/lib/storage', 'src/services/speech', 'src/lib/speech',
  'src/app/components/voice', 'src/components/scroll', 'src/app/api/speech'];
const extra = ['src/auth.ts', 'src/lib/database/prisma.ts', 'src/lib/database/elearning.ts', 'src/app/api/register/route.ts',
  'src/lib/oauth-provider-policy.ts', 'src/services/productivity-layer/academics.ts',
  'src/hooks/sequential-poll.ts', 'public/audio/pcm-processor.js',
  'src/lib/database/elearning-url.ts', 'src/lib/service-error.ts', 'src/lib/database/availability.ts',
  'src/lib/cron-auth.ts', 'src/lib/account-domains.ts', 'src/proxy.ts',
  'src/app/api/webhooks/ai-ingest/route.ts', 'src/app/api/webhooks/tutor/questions/route.ts',
  ...['ai-ingest', 'learning-ai', 'revision-generation'].map(x => `src/app/api/cron/${x}/route.ts`)];
function files(dir) { return fs.readdirSync(dir, { withFileTypes: true }).flatMap(e => e.isDirectory() ? files(`${dir}/${e.name}`) : /\.(tsx?|mts)$/.test(e.name) ? [`${dir}/${e.name}`] : []); }
const paths = [...new Set([...roots.flatMap(files), ...extra.filter(f => fs.existsSync(f))])].sort();
const functionNode = n => ts.isFunctionDeclaration(n) || ts.isFunctionExpression(n) || ts.isArrowFunction(n) || ts.isMethodDeclaration(n) || ts.isConstructorDeclaration(n) || ts.isGetAccessorDeclaration(n) || ts.isSetAccessorDeclaration(n);
const short = (s, n = 220) => s.replace(/\s+/g, ' ').slice(0, n);
const escape = s => String(s).replace(/\|/g, '\\|').replace(/\n/g, ' ');
const records = [];
for (const file of paths) {
  const source = fs.readFileSync(file, 'utf8');
  const sf = ts.createSourceFile(file, source, ts.ScriptTarget.Latest, true, file.endsWith('tsx') ? ts.ScriptKind.TSX : ts.ScriptKind.TS);
  if (sf.parseDiagnostics.length) throw new Error(`Cannot parse ${file}: ${sf.parseDiagnostics.map(d => ts.flattenDiagnosticMessageText(d.messageText, ' ')).join('; ')}`);
  const line = n => sf.getLineAndCharacterOfPosition(n.getStart(sf)).line + 1;
  const imports = sf.statements.filter(ts.isImportDeclaration).map(n => ({ from: n.moduleSpecifier.text, clause: n.importClause?.getText(sf) ?? '' }));
  const functions = [];
  function visit(n, parentName = null) {
    let nextParent = parentName;
    if (functionNode(n) && n.body) {
      const p = n.parent;
      const name = n.name?.getText(sf) || (ts.isVariableDeclaration(p) ? p.name.getText(sf) : ts.isPropertyAssignment(p) ? p.name.getText(sf) : ts.isConstructorDeclaration(n) ? 'function Object() { [native code] }' : `anonymous@${line(n)}:${sf.getLineAndCharacterOfPosition(n.getStart(sf)).character + 1}`);
      const calls = [], guards = [], returns = [], db = [], network = [];
      function inspect(child) {
        if (child !== n && functionNode(child)) return;
        if (ts.isCallExpression(child) || ts.isTaggedTemplateExpression(child)) {
          const expression = ts.isCallExpression(child) ? child.expression.getText(sf) : child.tag.getText(sf);
          const entry = { line: line(child), expression, source: short(child.getText(sf), 400) };
          calls.push(entry);
          if (/^(elearningDb|prisma|tx|db|core)\./.test(expression) && /\.(findUnique(?:OrThrow)?|findFirst(?:OrThrow)?|findMany|create(?:Many)?|update(?:Many)?|upsert|delete(?:Many)?|count|aggregate|groupBy|\$queryRaw(?:Unsafe)?|\$executeRaw(?:Unsafe)?|\$transaction)$/.test(expression)) db.push(entry);
          if (/\b(fetch|requestIngest|requestDelete|requestExplanation|callAi|learningRequest|embed|judge|createSignedUploadUrl|createSignedDownloadUrl|getObjectSize|removeObject|requestAttachmentUpload|requestAttachmentDelete|requestDocumentStatus)\b/.test(expression)) network.push(entry);
        }
        if (ts.isIfStatement(child)) guards.push({ line: line(child), condition: child.expression.getText(sf), consequence: short(child.thenStatement.getText(sf), 400) });
        if (ts.isThrowStatement(child)) guards.push({ line: line(child), throws: child.expression.getText(sf) });
        if (ts.isReturnStatement(child)) returns.push({ line: line(child), expression: short(child.expression?.getText(sf) ?? '', 500) });
        ts.forEachChild(child, inspect);
      }
      inspect(n);
      if (ts.isArrowFunction(n) && !ts.isBlock(n.body)) returns.push({ line: line(n.body), expression: short(n.body.getText(sf), 500) });
      const comment = source.slice(n.getFullStart(), n.getStart(sf)).trim();
      functions.push({ name, parent: parentName, line: line(n), endLine: sf.getLineAndCharacterOfPosition(n.end).line + 1,
        parameters: n.parameters.map(x => x.getText(sf)), async: !!n.modifiers?.some(m => m.kind === ts.SyntaxKind.AsyncKeyword),
        comment, calls, guards, returns, databaseCallSites: db, externalCallSites: network });
      nextParent = name;
    }
    ts.forEachChild(n, child => visit(child, nextParent));
  }
  visit(sf);
  records.push({ file, lines: source.split('\n').length, client: /^['"]use client['"]/m.test(source), imports, functions });
}
const group = f => f.startsWith('src/services/e-learning/') ? 'service-' + f.split('/')[2] : f.startsWith('src/app/api/e-learning/') ? 'api' : f.startsWith('src/features/e-learning/') ? 'ui-' + (['student', 'faculty', 'hod', 'dapu'].includes(f.split('/')[3]) ? f.split('/')[3] : 'shared') : 'infrastructure';
const groups = Map.groupBy(records, r => group(r.file));
const sourceLink = (f, from = `${destination}/functions`) => path.relative(from, f);
fs.mkdirSync(`${destination}/functions`, { recursive: true });
for (const [name, modules] of groups) {
  let md = `# E Learning ${name.replaceAll('-', ' ')} function reference\n\n[Inspection guide](../README.md) · [Source inventory](../source-inventory.md)\n\nGenerated from TypeScript syntax. Entries include private helpers, components, event handlers, effects, and anonymous callbacks. Calls and guards are lexical source order, **not an execution trace**. Each function owns its immediate body; nested callbacks have separate entries. A database call site is not an SQL count. Imported helpers can add work. Full source links provide uncropped expressions.\n\n`;
  for (const sourceModule of modules) {
    md += `## ${sourceModule.file}\n\n[Open source](${sourceLink(sourceModule.file)}) · ${sourceModule.lines} lines · ${sourceModule.client ? 'client component module' : 'server or shared module'}\n\n`;
    if (sourceModule.imports.length) md += `Dependencies: ${sourceModule.imports.map(i => '`' + i.from + '`').join(', ')}.\n\n`;
    if (!sourceModule.functions.length) md += 'No function bodies declared in this module. Inspect its constants, types, styles or exports in source.\n\n';
    for (const fn of sourceModule.functions) {
      md += `### ${fn.name}\n\nSource lines ${fn.line}–${fn.endLine}${fn.parent ? `; nested in \`${fn.parent}\`` : ''}. ${fn.async ? 'Async function.' : 'Synchronous function; may return a Promise.'}\n\n`;
      md += `Inputs: ${fn.parameters.length ? fn.parameters.map(x => '`' + short(x, 600) + '`').join(', ') : 'none'}.\n\n`;
      if (fn.comment) md += `Source comment: ${fn.comment.replaceAll('/*', '').replaceAll('*/', '').replace(/^\s*\/\/\s?/gm, '').trim()}\n\n`;
      md += `Direct database API call sites: **${fn.databaseCallSites.length}**${fn.databaseCallSites.length ? ' (' + fn.databaseCallSites.map(c => '`' + c.expression + '`').join(', ') + ')' : ''}. Recognized external service call sites: **${fn.externalCallSites.length}**. These are syntactic counts, not runtime totals.\n\n`;
      if (fn.guards.length) md += 'Branches and failures:\n\n' + fn.guards.map(g => `- L${g.line}: ${g.throws ? 'throws `' + short(g.throws, 500) + '`' : '`' + short(g.condition, 500) + '` → `' + g.consequence + '`'}`).join('\n') + '\n\n';
      if (fn.calls.length) md += 'Calls in source order (loop iterations, branch choices, and callback execution change the runtime sequence):\n\n' + fn.calls.map(c => `- L${c.line}: \`${escape(c.source)}\``).join('\n') + '\n\n';
      if (fn.returns.length) md += 'Returns:\n\n' + fn.returns.map(r => `- L${r.line}: \`${escape(r.expression || '(void)')}\``).join('\n') + '\n\n';
    }
  }
  fs.writeFileSync(`${destination}/functions/${name}.md`, md);
}
const totalFunctions = records.reduce((n, r) => n + r.functions.length, 0);
let inventory = `# E Learning source inventory\n\n[Start here](README.md). Generated by \`node dev/scripts/inspect-elearning.mjs\`.\n\n${records.length} application source modules; ${totalFunctions} function bodies including anonymous callbacks; ${records.reduce((n, r) => n + r.lines, 0)} source lines (split on newline). Generated clients, node_modules, test functions, seed/reset tooling, CSS and external AI service implementations are outside the function catalog. Tests and SQL are covered separately in the guide.\n\n| Source | Functions | Lines | Reference |\n|---|---:|---:|---|\n`;
for (const r of records) inventory += `| [${r.file}](${sourceLink(r.file, destination)}) | ${r.functions.length} | ${r.lines} | [Read](functions/${group(r.file)}.md) |\n`;
inventory += '\n## Imports outside the catalog\n\nThese are explicit boundaries, not claims of full transitive dependency coverage. Runtime packages and shared platform modules can do additional work.\n\n';
const known = new Set(paths);
for (const r of records) for (const i of r.imports) {
  let target;
  if (i.from.startsWith('@/services/')) target = i.from.slice(2);
  else if (i.from.startsWith('@/')) target = 'src/' + i.from.slice(2);
  else if (i.from.startsWith('.')) target = path.normalize(path.join(path.dirname(r.file), i.from));
  if (target && !['.ts', '.tsx', '/index.ts', '/index.tsx', ''].some(ext => known.has(target + ext))) inventory += `- \`${r.file}\` → \`${i.from}\`\n`;
}
fs.writeFileSync(`${destination}/source-inventory.md`, inventory);
fs.writeFileSync(`${destination}/inventory.json`, JSON.stringify({ files: records.length, functions: totalFunctions, modules: records }, null, 2) + '\n');
let routes = '# E Learning routes and request entry points\n\n[Start here](README.md). Each row lists direct named calls; follow its reference for inputs, branches, nested callbacks and further service calls. Counts are lexical call sites, not total request costs. Layouts, middleware, auth callbacks, rerenders and external services add work.\n\n| Entry | Function | Direct calls | Reference |\n|---|---|---|---|\n';
for (const r of records.filter(r => /(?:page|layout|route|actions)\.tsx?$/.test(r.file))) for (const fn of r.functions.filter(f => !f.parent)) routes += `| [${r.file}:${fn.line}](${sourceLink(r.file, destination)}) | ${fn.name} | ${escape([...new Set(fn.calls.map(c => c.expression))].map(x => '`' + short(x, 100) + '`').join(', '))} | [Read](functions/${group(r.file)}.md) |\n`;
fs.writeFileSync(`${destination}/routes-and-actions.md`, routes);

// Prisma blocks are simple line-delimited declarations; preserve every field and annotation verbatim.
const schema = fs.readFileSync('prisma/elearning/schema.prisma', 'utf8');
const blocks = [...schema.matchAll(/^(model|enum)\s+(\w+)\s*\{([\s\S]*?)^\}/gm)];
const models = new Set(blocks.filter(b => b[1] === 'model').map(b => b[2]));
let database = '# E Learning database dictionary\n\n[Start here](README.md). Generated from `prisma/elearning/schema.prisma`; every model field, enum value, index, unique key, map and declared relationship is preserved below. A Prisma model is a table unless mapped; relation arrays are virtual inverse links, not stored array columns. `userId` strings without `@relation` are application references to Core identity, not foreign keys. JSON fields store flexible payloads rather than normalized columns. SQL patches can add constraints not expressible here; see the architecture guide.\n\n';
database += `${models.size} models and ${blocks.length - models.size} enums.\n\n## Relationship map\n\n\`\`\`mermaid\nerDiagram\n`;
const edges = [];
for (const b of blocks.filter(b => b[1] === 'model')) for (const l of b[3].split('\n')) {
  const m = /^\s*(\w+)\s+(\w+)(\?|\[\])?\s+.*@relation\(.*fields:/.exec(l);
  if (m && models.has(m[2])) { edges.push({ from: b[2], to: m[2], field: m[1], declaration: l.trim() }); database += `  ${m[2]} ${m[3] === '?' ? '|o' : '||'}--o{ ${b[2]} : "${m[1]}"\n`; }
}
database += '```\n\nThe overview shows each owning foreign key as a parent to child edge. Consult `@unique` and `@@unique` below for one to one restrictions; the overview intentionally does not infer those cardinalities. Nullable keys allow a missing parent.\n\n';
for (const b of blocks) {
  database += `## ${b[2]}\n\nSchema line ${schema.slice(0, b.index).split('\n').length}.\n\n\`\`\`prisma\n${b[0]}\n\`\`\`\n\n`;
  if (b[1] === 'model') {
    const uses = records.filter(r => r.functions.some(f => f.calls.some(c => c.expression.includes('.' + b[2][0].toLowerCase() + b[2].slice(1) + '.'))));
    database += uses.length ? `Direct delegate references in catalog: ${uses.map(r => '[' + r.file + '](' + sourceLink(r.file, destination) + ')').join(', ')}. Transaction aliases use the same delegate names; raw SQL and dynamically accessed delegates may add uses.\n\n` : 'No direct delegate call found in catalog. Check raw SQL, seed/import tooling and legacy models before treating this table as unused.\n\n';
  }
}
const coreSchema = fs.readFileSync('prisma/schema.prisma', 'utf8');
database += '## Core identity and signup boundary\n\nThese three additional Core models and two enums participate in academic identity, signup and notifications. They are not part of the 71 academic models. User relations to other platform domains are preserved for accuracy, but those domains are outside this inspection. Authentication uses JWT sessions; this current Core schema does not declare separate NextAuth Account or Session tables.\n\n';
for (const b of coreSchema.matchAll(/^(model|enum)\s+(User|PendingSignup|Notification|Role|NotificationScope)\s*\{([\s\S]*?)^\}/gm)) database += `### Core ${b[2]}\n\nCore schema line ${coreSchema.slice(0, b.index).split('\n').length}.\n\n\`\`\`prisma\n${b[0]}\n\`\`\`\n\n`;
fs.writeFileSync(`${destination}/database-dictionary.md`, database);
fs.writeFileSync(`${destination}/relationships.json`, JSON.stringify(edges, null, 2) + '\n');
console.log(JSON.stringify({ modules: records.length, functionBodies: totalFunctions, models: models.size, enums: blocks.length - models.size, groups: [...groups.keys()] }));
