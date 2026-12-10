import { execFileSync } from 'node:child_process';
import { appendFileSync, existsSync, readFileSync, writeFileSync } from 'node:fs';

type ReadSource = (path: string) => string | undefined;

interface SurfaceFile {
  path: string;
  list: (source: string) => string[];
}

const IDENTIFIER = '[A-Za-z0-9_$]+';
const OBJECT_OPENER = new RegExp(`^( *)(${IDENTIFIER})(?: =|:) \\{\\s*$`);
const V1_METHOD = new RegExp(`^( *)(${IDENTIFIER}): (?:this\\._bind\\()?${IDENTIFIER}\\)?,`);
const V2_METHOD = new RegExp(`^( *)(${IDENTIFIER}): \\(.*\\) => transport\\.`);
const EXPORTED_TYPE = new RegExp(`^export (?:type|interface|const|enum|function|class) ([A-Z][A-Za-z0-9_$]*)`, 'gm');
const NAMED_EXPORT_BLOCK = /^export (?:type )?\{([^}]*)\}/gm;

const SURFACE: SurfaceFile[] = [
  { path: 'src/index.ts', list: listIndexExports },
  { path: 'src/client.ts', list: (source) => listNamespaceMethods({ source, methodLine: V1_METHOD }).map((name) => `client.${name}`) },
  { path: 'src/generated/types.gen.ts', list: listExportedTypes },
  { path: 'src/v2/generated/namespaces.gen.ts', list: (source) => listNamespaceMethods({ source, methodLine: V2_METHOD }).map((name) => `client.v2.${name}`) },
  { path: 'src/v2/generated/types.gen.ts', list: (source) => listExportedTypes(source).map((name) => `V2.${name}`) },
];

function listNamespaceMethods({ source, methodLine }: { source: string; methodLine: RegExp }): string[] {
  const names: string[] = [];
  const path: { indent: number; name: string }[] = [];
  for (const line of source.split('\n')) {
    const opener = OBJECT_OPENER.exec(line);
    const method = opener ? null : methodLine.exec(line);
    const match = opener ?? method;
    if (!match) continue;
    const indent = match[1].length;
    while (path.length > 0 && path[path.length - 1].indent >= indent) path.pop();
    if (opener) path.push({ indent, name: opener[2] });
    else names.push([...path.map((segment) => segment.name), match[2]].join('.'));
  }
  return names;
}

function listExportedTypes(source: string): string[] {
  return [...source.matchAll(EXPORTED_TYPE)].map((match) => match[1]);
}

function listIndexExports(source: string): string[] {
  const names = [...source.matchAll(NAMED_EXPORT_BLOCK)].flatMap((match) =>
    match[1]
      .split(',')
      .map((entry) => entry.trim().replace(/^type\s+/, '').split(/\s+as\s+/).pop() ?? '')
      .filter((name) => name.length > 0),
  );
  const namespaces = [...source.matchAll(new RegExp(`^export (?:type )?\\* as (${IDENTIFIER})`, 'gm'))].map((match) => match[1]);
  return [...names, ...namespaces];
}

function git(args: string[]): string {
  return execFileSync('git', args, { encoding: 'utf8', maxBuffer: 512 * 1024 * 1024, stdio: ['ignore', 'pipe', 'pipe'] });
}

function readAtRef(ref: string): ReadSource {
  const commit = git(['rev-parse', '--verify', `${ref}^{commit}`]).trim();
  const tracked = new Set(git(['ls-tree', '-r', '--name-only', commit, '--', ...SURFACE.map((file) => file.path)]).split('\n'));
  return (path) => (tracked.has(path) ? git(['show', `${commit}:${path}`]) : undefined);
}

function readWorkingTree(path: string): string | undefined {
  return existsSync(path) ? readFileSync(path, 'utf8') : undefined;
}

function listSurface(read: ReadSource): Set<string> {
  const names = new Set<string>();
  for (const file of SURFACE) {
    const source = read(file.path);
    if (source === undefined) continue;
    const listed = file.list(source);
    if (listed.length === 0 && source.trim().length > 0) {
      throw new Error(`No public names found in ${file.path}; its format may have changed.`);
    }
    for (const name of listed) names.add(name);
  }
  return names;
}

function parseArgs(argv: string[]): { base: string; head: string | undefined; removedFile: string | undefined } {
  const valueOf = (flag: string) => {
    const index = argv.indexOf(flag);
    return index >= 0 ? argv[index + 1] : undefined;
  };
  const base = valueOf('--base');
  if (!base) throw new Error('Usage: detect-removed-exports.ts --base <git ref> [--head <git ref>] [--removed-file <path>]');
  return { base, head: valueOf('--head'), removedFile: valueOf('--removed-file') };
}

function writeGithubOutput({ bump, removedCount }: { bump: 'minor' | 'patch'; removedCount: number }): void {
  const outputPath = process.env.GITHUB_OUTPUT;
  if (!outputPath) return;
  appendFileSync(outputPath, `bump=${bump}\nremoved_count=${removedCount}\n`);
}

function main(): void {
  const { base, head, removedFile } = parseArgs(process.argv.slice(2));
  const before = listSurface(readAtRef(base));
  const after = listSurface(head ? readAtRef(head) : readWorkingTree);
  const removed = [...before].filter((name) => !after.has(name)).sort();
  const bump = removed.length > 0 ? 'minor' : 'patch';
  console.log(`Public names: ${before.size} at ${base}, ${after.size} at ${head ?? 'working tree'}.`);
  console.log(`Removed or renamed: ${removed.length}. Version bump: ${bump}.`);
  for (const name of removed) console.log(`  - ${name}`);
  if (removedFile) writeFileSync(removedFile, removed.map((name) => `${name}\n`).join(''));
  writeGithubOutput({ bump, removedCount: removed.length });
}

main();
