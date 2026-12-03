#!/usr/bin/env npx ts-node

/**
 * Auto-generates client.ts from OpenAPI spec
 * Groups endpoints by tags and creates ergonomic method names
 */

import * as fs from 'fs';
import * as yaml from 'yaml';
import * as path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

interface OpenAPISpec {
  paths: Record<string, Record<string, OperationObject>>;
}

interface OperationObject {
  tags?: string[];
  operationId?: string;
  summary?: string;
}

// Map OpenAPI tags to SDK namespace names
const TAG_TO_NAMESPACE: Record<string, string> = {
  'Posts': 'posts',
  'Accounts': 'accounts',
  'Profiles': 'profiles',
  'Analytics': 'analytics',
  'Account Groups': 'accountGroups',
  'Queue': 'queue',
  'Webhooks': 'webhooks',
  'API Keys': 'apiKeys',
  'Media': 'media',
  'Tools': 'tools',
  'Users': 'users',
  'Usage': 'usage',
  'Logs': 'logs',
  'Connect': 'connect',
  'Reddit Search': 'reddit',
  'Invites': 'invites',
  'GMB Reviews': 'accounts',  // Group under accounts
  'LinkedIn Mentions': 'accounts',  // Group under accounts
};

// Map HTTP methods to function name prefixes in generated code
const METHOD_PREFIX: Record<string, string> = {
  'get': 'get',
  'post': 'post',
  'put': 'put',
  'patch': 'patch',
  'delete': 'delete',
};

// Convert path to generated function name (fallback when no operationId)
// e.g., /v1/posts/{postId} + GET -> getV1PostsByPostId
function pathToFunctionName(pathStr: string, method: string): string {
  const prefix = METHOD_PREFIX[method] || method;

  // Convert path to camelCase function name
  const pathPart = pathStr
    .replace(/^\//, '') // Remove leading slash
    .replace(/\{([^}]+)\}/g, 'By$1') // {postId} -> ByPostId
    .split(/[/-]/)
    .map((part, index) => {
      if (index === 0) return part.toLowerCase();
      return part.charAt(0).toUpperCase() + part.slice(1).toLowerCase();
    })
    .join('');

  return prefix + pathPart.charAt(0).toUpperCase() + pathPart.slice(1);
}

// Get the actual generated function name - uses operationId if available
function getGeneratedFunctionName(operationId: string | undefined, pathStr: string, method: string): string {
  if (operationId) {
    // hey-api uses operationId directly as the function name
    return operationId;
  }
  // Fallback to path-based name
  return pathToFunctionName(pathStr, method);
}

// Convert operationId or path to a friendly method name
function toMethodName(operationId: string | undefined, pathStr: string, method: string): string {
  if (operationId) {
    // Use operationId directly as method name (already camelCase)
    return operationId;
  }

  // Fallback: derive from path
  const pathParts = pathStr.split('/').filter(p => p && !p.startsWith('{') && p !== 'v1');
  const lastPart = pathParts[pathParts.length - 1] || 'resource';

  const methodMap: Record<string, string> = {
    'get': pathStr.includes('{') ? 'get' : 'list',
    'post': 'create',
    'put': 'update',
    'patch': 'update',
    'delete': 'delete',
  };

  return methodMap[method] || method;
}

// Group operations by tag/namespace
interface OperationInfo {
  functionName: string;
  methodName: string;
  path: string;
  method: string;
  summary?: string;
}

function groupOperationsByNamespace(spec: OpenAPISpec): Map<string, OperationInfo[]> {
  const namespaces = new Map<string, OperationInfo[]>();

  for (const [pathStr, pathItem] of Object.entries(spec.paths)) {
    for (const [method, operation] of Object.entries(pathItem)) {
      if (!['get', 'post', 'put', 'patch', 'delete'].includes(method)) continue;

      const tags = operation.tags || ['Other'];
      const primaryTag = tags[0];
      const namespace = TAG_TO_NAMESPACE[primaryTag] || primaryTag.toLowerCase().replace(/\s+/g, '');

      if (!namespaces.has(namespace)) {
        namespaces.set(namespace, []);
      }

      const functionName = getGeneratedFunctionName(operation.operationId, pathStr, method);
      const methodName = toMethodName(operation.operationId, pathStr, method);

      namespaces.get(namespace)!.push({
        functionName,
        methodName,
        path: pathStr,
        method,
        summary: operation.summary,
      });
    }
  }

  return namespaces;
}

// Handle special nested namespaces (connect.facebook, connect.telegram, etc.)
function organizeConnectNamespace(operations: OperationInfo[]): { flat: OperationInfo[], nested: Map<string, OperationInfo[]> } {
  const flat: OperationInfo[] = [];
  const nested = new Map<string, OperationInfo[]>();

  const subNamespaces = ['facebook', 'googlebusiness', 'linkedin', 'pinterest', 'snapchat', 'bluesky', 'telegram'];

  for (const op of operations) {
    const pathLower = op.path.toLowerCase();
    let foundSub = false;

    for (const sub of subNamespaces) {
      // Whole path segment only: /connect/snapchat-ads/* is an ads connector and stays flat on connect.
      if (new RegExp(`/connect/${sub}(/|$)`).test(pathLower)) {
        const subName = sub === 'googlebusiness' ? 'googleBusiness' : sub;
        if (!nested.has(subName)) {
          nested.set(subName, []);
        }
        nested.get(subName)!.push(op);
        foundSub = true;
        break;
      }
    }

    if (!foundSub) {
      flat.push(op);
    }
  }

  return { flat, nested };
}

// Generate the client.ts file content
function generateClientCode(namespaces: Map<string, OperationInfo[]>): string {
  // Collect all function imports
  const allFunctions: string[] = [];
  for (const operations of namespaces.values()) {
    for (const op of operations) {
      if (!allFunctions.includes(op.functionName)) {
        allFunctions.push(op.functionName);
      }
    }
  }
  allFunctions.sort();

  // Generate imports
  const imports = `import packageJson from '../package.json';
import { createClient, createConfig, type Client } from '@hey-api/client-fetch';
import {
${allFunctions.map(f => `  ${f},`).join('\n')}
} from './generated/sdk.gen';

import { ZernioApiError, ValidationError, parseApiError } from './errors';
import { sendTrackedEvent, type TrackOptions, type TrackResult } from './track';
import { createV2Client, type V2Client } from './v2/client';
import type { V2Options } from './v2/types';`;

  // Generate interface
  const interfaceCode = `
export interface ClientOptions {
  /**
   * API key for authentication. Defaults to process.env['ZERNIO_API_KEY'] (falls back to LATE_API_KEY).
   */
  apiKey?: string | undefined;

  /**
   * Override the default base URL for the API.
   * @default "https://zernio.com/api"
   */
  baseURL?: string | null | undefined;

  /**
   * Maximum time in milliseconds for each request, response body included. A timed-out call rejects with a \`TimeoutError\` DOMException. \`0\` or \`Infinity\` disables it, and a \`signal\` passed to a call replaces it for that call. Creates with \`publishNow\` publish inside the request and can take minutes.
   * @default 300000
   */
  timeout?: number;

  /**
   * Default headers to include with every request.
   */
  defaultHeaders?: Record<string, string>;

  /**
   * Custom fetch used for every request, e.g. to log, trace or proxy calls. It receives the final \`Request\`, auth header included. A \`fetch\` passed to a single call replaces it for that call.
   * @default globalThis.fetch
   */
  fetch?: typeof fetch;

  v2?: V2Options;
}`;

  // Generate namespace properties
  const namespaceProps: string[] = [];

  for (const [namespace, operations] of namespaces.entries()) {
    if (namespace === 'connect') {
      // Special handling for connect with nested namespaces
      const { flat, nested } = organizeConnectNamespace(operations);

      let connectCode = `  /**
   * Connect API - OAuth connection flows
   */
  connect = {`;

      // Add flat methods
      for (const op of flat) {
        connectCode += `\n    ${op.methodName}: this._bind(${op.functionName}),`;
      }

      // Add nested namespaces
      for (const [subName, subOps] of nested.entries()) {
        connectCode += `\n    ${subName}: {`;
        for (const op of subOps) {
          connectCode += `\n      ${op.methodName}: this._bind(${op.functionName}),`;
        }
        connectCode += `\n    },`;
      }

      connectCode += `\n  };`;
      namespaceProps.push(connectCode);
    } else {
      // Regular namespace
      const comment = getNamespaceComment(namespace);
      let code = `  /**
   * ${comment}
   */
  ${namespace} = {`;

      for (const op of operations) {
        code += `\n    ${op.methodName}: this._bind(${op.functionName}),`;
      }

      code += `\n  };`;
      namespaceProps.push(code);
    }
  }

  // Fallback namespace names (tag.toLowerCase, no camelCase map entries) — must
  // match what groupOperationsByNamespace produces for the ad-* tags.
  const AD_NAMESPACES = ['adcampaigns', 'adaccounts', 'adcreatives', 'adaudiences', 'adtargeting', 'adinsights', 'conversions', 'messagingads', 'reachandfrequency', 'leadgen', 'trackingtags'];
  if (!namespaces.has('ads')) {
    const adAliasEntries: { ns: string; op: OperationInfo }[] = [];
    const seen = new Set<string>();
    for (const ns of AD_NAMESPACES) {
      for (const op of namespaces.get(ns) ?? []) {
        if (seen.has(op.methodName)) continue;
        seen.add(op.methodName);
        adAliasEntries.push({ ns, op });
      }
    }
    if (adAliasEntries.length > 0) {
      let adsCode = `  /**
   * @deprecated The \`ads\` namespace has been split. Use one of these instead:
   * ${AD_NAMESPACES.map(n => 'zernio.' + n).join(', ')}.
   * This backward-compatibility alias will be removed in a future major version.
   */
  ads = {`;
      // Per-method @deprecated so every ad method is individually flagged, each
      // pointing at its exact new namespace.
      for (const { ns, op } of adAliasEntries) {
        adsCode += `\n    /** @deprecated Use \`zernio.${ns}.${op.methodName}\` instead. */`;
        adsCode += `\n    ${op.methodName}: this._bind(${op.functionName}),`;
      }
      adsCode += `\n  };`;
      namespaceProps.push(adsCode);
    }
  }

  // Generate class
  const classCode = `
/**
 * API Client for the Zernio API.
 *
 * @example
 * \`\`\`typescript
 * import Zernio from '@zernio/node';
 *
 * const zernio = new Zernio({
 *   apiKey: process.env['ZERNIO_API_KEY'], // This is the default and can be omitted
 * });
 *
 * async function main() {
 *   const post = await zernio.posts.create({
 *     body: {
 *       content: 'Hello from the Zernio SDK!',
 *       platforms: [{ platform: 'twitter', accountId: 'acc_123' }],
 *       publishNow: true,
 *     },
 *   });
 *   console.log(post.data);
 * }
 *
 * main();
 * \`\`\`
 */
export class Zernio {
  private _timeout: number | undefined;

  private _fetch: typeof fetch | undefined;

  private _headers: Record<string, string> = {};

  /**
   * HTTP client owned by this instance. Every namespace method below is bound
   * to it, so two Zernio instances in the same process never see each other's
   * credentials.
   */
  private _client!: Client;

  /**
   * Wrapper around \`_client\` that \`_bind\` injects into operations. Identical
   * to \`_client\` except that its HTTP methods strip the \`client\` selector from
   * request options before dispatch (see \`_stripClientSelector\`).
   */
  private _dispatchClient!: Client;

  /**
   * API key used for authentication.
   */
  apiKey: string;

  /**
   * Base URL for API requests.
   */
  baseURL: string;

  v2: V2Client;

  /**
   * Routes a generated operation through this instance's client, preserving the
   * operation's own signature. Reads \`_client\` when the method is called, not
   * when it is bound, because class fields initialize before the constructor
   * body runs. Each call gets its own timeout signal.
   */
  private _bind<F>(operation: F): F {
    return ((options?: Record<string, unknown>) => {
      const unsafeParam = Zernio._findDotSegmentParam(options?.['path']);
      if (unsafeParam !== undefined) {
        return Promise.reject(new ValidationError(
          \`Path parameter "\${unsafeParam}" cannot be empty, "." or "..": the URL parser would send the request to a different endpoint.\`,
          { [unsafeParam]: ['must not be empty, "." or ".."'] },
          { code: 'invalid_path_parameter', param: unsafeParam }));
      }
      const withClient = { ...options };
      if (withClient['client'] === undefined) {
        withClient['client'] = this._dispatchClient;
      }
      // A caller signal replaces the timeout instead of joining it: AbortSignal.any needs Node 18.17 and engines allows 18.0.
      if (withClient['signal'] === undefined && this._timeout !== undefined) {
        withClient['signal'] = AbortSignal.timeout(this._timeout);
      }
      return (operation as (opts: unknown) => unknown)(withClient);
    }) as F;
  }

  // WHATWG URL drops "." and ".." segments (and their %2e forms), so a dot-only param can't be escaped, only refused.
  private static _findDotSegmentParam(path: unknown): string | undefined {
    if (!path || typeof path !== 'object') return undefined;
    for (const [name, value] of Object.entries(path)) {
      const segment = Array.isArray(value) ? value.join(',') : value;
      if (typeof segment === 'string' && ['', '.', '..'].includes(segment)) return name;
    }
    return undefined;
  }

  /**
   * TODO: remove once hey-api ships a fix for
   * https://github.com/hey-api/hey-api/issues/4177 and we can upgrade.
   *
   * \`_bind\` injects the per-instance client into each operation's options
   * under the \`client\` key, and the generated operations forward that whole
   * options object to @hey-api/client-fetch, which spreads it into the fetch
   * \`RequestInit\`. Node's undici ignores unknown init fields, but Deno defines
   * its own \`client\` init option (a \`Deno.HttpClient\`) and validates it, so
   * \`new Request(...)\` throws and every SDK call fails on Deno, Deno Deploy,
   * and Supabase Edge Functions. The selector has already done its job by the
   * time an HTTP method runs, so this wrapper strips it before hey-api builds
   * the request. The real client is left untouched — config and interceptors
   * still live on it, and the wrapper delegates everything else to it.
   */
  private static _stripClientSelector(client: Client): Client {
    const wrapped = Object.create(client) as Client;
    const methods = [
      'connect',
      'delete',
      'get',
      'head',
      'options',
      'patch',
      'post',
      'put',
      'trace',
    ] as const;
    for (const method of methods) {
      const dispatch = client[method] as (requestOptions?: unknown) => unknown;
      (wrapped as unknown as Record<string, unknown>)[method] = (
        requestOptions?: Record<string, unknown>
      ) => {
        if (requestOptions && 'client' in requestOptions) {
          const sanitized = { ...requestOptions };
          delete sanitized['client'];
          return dispatch(sanitized);
        }
        return dispatch(requestOptions);
      };
    }
    return wrapped;
  }

${namespaceProps.join('\n\n')}

  /**
   * Send one conversion event to every destination saved for the profile (\`POST /v1/events\`). Rate limits, server
   * errors and network failures are retried with backoff; a refused event throws a \`TrackError\` naming the field
   * to fix. Resolves with the event's \`eventId\` (generated when you pass none), so your browser pixel can send
   * the same one and the platforms count the conversion once.
   *
   * @example
   * const { eventId } = await zernio.track('Purchase', { profileId, value: 49.9, currency: 'EUR', orderId: 'ord_1', user: { email } });
   */
  track = (eventName: string, options: TrackOptions): Promise<TrackResult> =>
    sendTrackedEvent({
      connection: { apiKey: this.apiKey, baseURL: this.baseURL, headers: this._headers, fetch: this._fetch, timeout: this._timeout },
      eventName,
      options,
    });

  /**
   * Create a new Zernio API client.
   *
   * @param options - Configuration options for the client
   */
  constructor(options: ClientOptions = {}) {
    // Check ZERNIO_API_KEY first, fall back to LATE_API_KEY for backwards compatibility
    const apiKey = options.apiKey ?? process.env['ZERNIO_API_KEY'] ?? process.env['LATE_API_KEY'];

    if (!apiKey) {
      throw new ZernioApiError(
        "The ZERNIO_API_KEY environment variable is missing or empty; either provide it, or instantiate the Zernio client with an apiKey option, like new Zernio({ apiKey: 'sk_...' }). LATE_API_KEY is also supported for backwards compatibility.",
        401,
        'missing_api_key'
      );
    }

    this.apiKey = apiKey;
    this.baseURL = options.baseURL ?? 'https://zernio.com/api';
    // AbortSignal.timeout throws a RangeError outside uint32 integers, and \`timeout\` was
    // ignored by every earlier release, so no value an integrator already passes may start throwing.
    const timeout = options.timeout ?? 300000;
    this._timeout =
      timeout > 0 && Number.isFinite(timeout) ? Math.min(Math.ceil(timeout), 2 ** 32 - 1) : undefined;

    // One client per instance. Interceptors used to be registered on the
    // module-global client, so every \`new Zernio()\` stacked another auth
    // interceptor on the same shared client and the last-constructed key won
    // for ALL in-flight requests — one tenant's call could carry another
    // tenant's token. User-Agent and defaultHeaders are applied at config time
    // (not via the interceptor) because Node 20's undici treats User-Agent as a
    // forbidden header on already-constructed Request objects, silently
    // dropping \`headers.set('User-Agent', …)\`.
    this._headers = {
      'User-Agent': \`zernio-node/\${packageJson.version}\`,
      ...(options.defaultHeaders ?? {}),
    };
    this._fetch = options.fetch;
    this.v2 = createV2Client({
      apiKey: () => this.apiKey,
      headers: options.defaultHeaders,
      fetch: options.fetch,
      options: options.v2,
    });
    this._client = createClient(
      createConfig({
        baseUrl: this.baseURL,
        headers: this._headers,
        fetch: options.fetch,
      })
    );

    // Deno / WinterCG compatibility: operations dispatch through a wrapper
    // that strips the \`client\` selector from request options (see
    // \`_stripClientSelector\`).
    this._dispatchClient = Zernio._stripClientSelector(this._client);

    // Add auth interceptor
    this._client.interceptors.request.use((request) => {
      request.headers.set('Authorization', \`Bearer \${this.apiKey}\`);
      return request;
    });

    // Add error handling interceptor
    this._client.interceptors.response.use(async (response) => {
      if (!response.ok) {
        let body: Record<string, unknown> | undefined;
        try {
          body = (await response.clone().json()) as Record<string, unknown>;
        } catch {
          // Ignore JSON parse errors
        }
        throw parseApiError(response, body);
      }
      return response;
    });
  }
}

/** @deprecated Use Zernio instead */
export const Late = Zernio;

// Default export for convenient usage
export default Zernio;
`;

  return imports + interfaceCode + classCode;
}

function getNamespaceComment(namespace: string): string {
  const comments: Record<string, string> = {
    'posts': 'Posts API - Create, schedule, and manage social media posts',
    'accounts': 'Accounts API - Manage connected social media accounts',
    'profiles': 'Profiles API - Manage workspace profiles',
    'analytics': 'Analytics API - Get performance metrics',
    'accountGroups': 'Account Groups API - Organize accounts into groups',
    'queue': 'Queue API - Manage posting queue',
    'webhooks': 'Webhooks API - Configure event webhooks',
    'apiKeys': 'API Keys API - Manage API keys',
    'media': 'Media API - Upload and manage media files',
    'tools': 'Tools API - Media download and utilities',
    'users': 'Users API - User management',
    'usage': 'Usage API - Get usage statistics',
    'logs': 'Logs API - Publishing logs',
    'connect': 'Connect API - OAuth connection flows',
    'reddit': 'Reddit API - Search and feed',
    'invites': 'Invites API - Team invitations',
  };
  return comments[namespace] || `${namespace} API`;
}

// Main execution
// openapi-ts (hey-api) normalizes some operationIds when it emits the SDK
// functions — notably acronyms, e.g. `connectOpenAIAdsCredentials` becomes
// `connectOpenAiAdsCredentials`. We use the operationId verbatim as the import
// name, which then fails to match the export. Reconcile each functionName
// against the real exports in sdk.gen.ts (case-insensitive) so imports always
// resolve. Runs after openapi-ts (sdk.gen.ts already generated).
function reconcileFunctionNames(namespaces: Map<string, OperationInfo[]>): void {
  const sdkPath = path.join(__dirname, '..', 'src', 'generated', 'sdk.gen.ts');
  if (!fs.existsSync(sdkPath)) return;
  const sdk = fs.readFileSync(sdkPath, 'utf-8');
  const byLower = new Map<string, string>();
  for (const m of sdk.matchAll(/export const (\w+) =/g)) {
    byLower.set(m[1].toLowerCase(), m[1]);
  }
  for (const ops of namespaces.values()) {
    for (const op of ops) {
      const actual = byLower.get(op.functionName.toLowerCase());
      if (actual && actual !== op.functionName) {
        op.functionName = actual;
      }
    }
  }
}

async function main() {
  const specPath = path.join(__dirname, '..', 'openapi.yaml');

  if (!fs.existsSync(specPath)) {
    console.error('OpenAPI spec not found at', specPath);
    console.error('Run "npm run fetch-spec" first');
    process.exit(1);
  }

  const specContent = fs.readFileSync(specPath, 'utf-8');
  const spec = yaml.parse(specContent) as OpenAPISpec;

  const namespaces = groupOperationsByNamespace(spec);
  reconcileFunctionNames(namespaces);
  const clientCode = generateClientCode(namespaces);

  const outputPath = path.join(__dirname, '..', 'src', 'client.ts');
  fs.writeFileSync(outputPath, clientCode);

  console.log('Generated client.ts with', namespaces.size, 'namespaces');
  for (const [name, ops] of namespaces.entries()) {
    console.log(`  - ${name}: ${ops.length} methods`);
  }
}

main().catch(console.error);
