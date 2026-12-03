import * as fs from 'fs';
import * as path from 'path';
import { fileURLToPath } from 'url';
import * as yaml from 'yaml';
import { createClient } from '@hey-api/openapi-ts';

const rootDir = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const specPath = path.join(rootDir, 'openapi-v2.yaml');
const outputDir = path.join(rootDir, 'src', 'v2', 'generated');

const HTTP_METHODS = ['get', 'post', 'put', 'patch', 'delete'] as const;
const RESERVED_NAMESPACES = new Set(['waitForJob']);

const TAG_TO_NAMESPACE: Record<string, string> = {
  'API keys': 'apiKeys',
  'CRM records': 'crmRecords',
  RCS: 'rcs',
  SMS: 'sms',
  WhatsApp: 'whatsapp',
  X: 'x',
  iMessage: 'imessage',
};

interface Parameter {
  in: string;
  name: string;
  required?: boolean;
}

interface Operation {
  operationId: string;
  tags?: string[];
  parameters?: Parameter[];
  requestBody?: { required?: boolean };
  responses?: Record<string, { content?: Record<string, unknown> }>;
  'x-idempotency'?: string;
  'x-pagination'?: string;
  'x-cost-class'?: string;
}

interface Spec {
  paths: Record<string, Partial<Record<(typeof HTTP_METHODS)[number], Operation>>>;
}

interface OperationEntry {
  id: string;
  namespace: string;
  method: string;
  path: string;
  operation: Operation;
}

function namespaceOf(tag: string): string {
  const mapped = TAG_TO_NAMESPACE[tag];
  if (mapped) return mapped;
  const words = tag.split(/[\s-]+/).filter(Boolean);
  return words
    .map((word, index) => (index === 0 ? word.toLowerCase() : word.charAt(0).toUpperCase() + word.slice(1).toLowerCase()))
    .join('');
}

function collectOperations(spec: Spec): OperationEntry[] {
  const entries: OperationEntry[] = [];
  for (const [pathTemplate, item] of Object.entries(spec.paths)) {
    for (const method of HTTP_METHODS) {
      const operation = item[method];
      if (!operation) continue;
      if (!operation.operationId) throw new Error(`${method.toUpperCase()} ${pathTemplate} has no operationId`);
      const namespace = namespaceOf(operation.tags?.[0] ?? 'Other');
      if (RESERVED_NAMESPACES.has(namespace)) throw new Error(`Tag namespace ${namespace} collides with a client.v2 helper`);
      entries.push({ id: operation.operationId, namespace, method: method.toUpperCase(), path: pathTemplate, operation });
    }
  }
  return entries;
}

function cursorLocation(entry: OperationEntry): 'query' | 'body' | undefined {
  if (entry.operation['x-pagination'] !== 'cursor') return undefined;
  const inQuery = entry.operation.parameters?.some((parameter) => parameter.in === 'query' && parameter.name === 'cursor');
  return inQuery ? 'query' : 'body';
}

function isBinary(entry: OperationEntry): boolean {
  return Object.entries(entry.operation.responses ?? {}).some(
    ([status, response]) => status.startsWith('2') && response.content?.['application/octet-stream'] !== undefined,
  );
}

function operationsTable(entries: OperationEntry[]): string {
  const rows = entries.map((entry) => {
    const fields = [`method: '${entry.method}'`, `path: '${entry.path}'`];
    if (entry.operation['x-idempotency'] === 'required') fields.push('idempotencyRequired: true');
    const cursor = cursorLocation(entry);
    if (cursor) fields.push(`cursor: '${cursor}'`);
    if (entry.operation['x-cost-class'] === 'job') fields.push('job: true');
    if (isBinary(entry)) fields.push('binary: true');
    return `  ${entry.id}: { ${fields.join(', ')} },`;
  });
  return `import type { OperationSpec } from '../types';

export const operations = {
${rows.join('\n')}
} satisfies Record<string, OperationSpec>;

export type OperationId = keyof typeof operations;
`;
}

function exportedTypes(typesSource: string): Map<string, string> {
  const byLower = new Map<string, string>();
  for (const match of typesSource.matchAll(/^export type (\w+) =/gm)) byLower.set(match[1].toLowerCase(), match[1]);
  return byLower;
}

function inputIsRequired(operation: Operation): boolean {
  const requiredParameter = operation.parameters?.some(
    (parameter) => parameter.in === 'path' || (parameter.in === 'query' && parameter.required === true),
  );
  return requiredParameter === true || operation.requestBody?.required === true;
}

function methodLines({ entry, types }: { entry: OperationEntry; types: Map<string, string> }): string[] {
  const dataType = types.get(`${entry.id}data`.toLowerCase());
  const responseType = types.get(`${entry.id}response`.toLowerCase());
  const inputType = dataType ? `OperationInput<T.${dataType}>` : 'CallOptions';
  const parameter = `options${inputIsRequired(entry.operation) ? '' : '?'}: ${inputType}`;
  const response = responseType ? `T.${responseType}` : 'unknown';
  const lines = [`      ${entry.id}: (${parameter}) => transport.send<${response}>('${entry.id}', options),`];
  if (cursorLocation(entry)) {
    lines.push(`      ${entry.id}All: (${parameter}) => transport.paginate<${response}>('${entry.id}', options),`);
  }
  return lines;
}

function namespacesSource({ entries, types }: { entries: OperationEntry[]; types: Map<string, string> }): string {
  const byNamespace = new Map<string, OperationEntry[]>();
  for (const entry of entries) byNamespace.set(entry.namespace, [...(byNamespace.get(entry.namespace) ?? []), entry]);
  const blocks = [...byNamespace.entries()].map(([namespace, members]) => {
    const lines = members.flatMap((entry) => methodLines({ entry, types }));
    return `    ${namespace}: {\n${lines.join('\n')}\n    },`;
  });
  return `import type * as T from './types.gen';
import type { CallOptions, OperationInput, Transport } from '../types';
import type { OperationId } from './operations.gen';

export function createNamespaces(transport: Transport<OperationId>) {
  return {
${blocks.join('\n')}
  };
}
`;
}

async function main(): Promise<void> {
  if (!fs.existsSync(specPath)) throw new Error(`OpenAPI v2 spec not found at ${specPath}. Run "npm run fetch-spec:v2" first.`);
  await createClient({ input: specPath, output: outputDir, client: '@hey-api/client-fetch', experimentalParser: true });
  for (const unused of ['sdk.gen.ts', 'index.ts']) fs.rmSync(path.join(outputDir, unused), { force: true });

  const spec = yaml.parse(fs.readFileSync(specPath, 'utf-8'), { maxAliasCount: -1 }) as Spec;
  const entries = collectOperations(spec);
  const types = exportedTypes(fs.readFileSync(path.join(outputDir, 'types.gen.ts'), 'utf-8'));
  fs.writeFileSync(path.join(outputDir, 'operations.gen.ts'), operationsTable(entries));
  fs.writeFileSync(path.join(outputDir, 'namespaces.gen.ts'), namespacesSource({ entries, types }));

  const namespaces = new Set(entries.map((entry) => entry.namespace));
  console.log(`Generated client.v2: ${entries.length} operations in ${namespaces.size} namespaces`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
