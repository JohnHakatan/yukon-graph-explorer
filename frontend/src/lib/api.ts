import { getApiBaseUrl } from './config';
import type { GraphNode, ConnectionSettings } from '../types/graph';

interface QueryPayload {
  host: string;
  port: string;
  query: string;
  nodeLimit?: number;
  useSSL?: boolean;
  ignoreSSLValidation?: boolean;
  username?: string;
  password?: string;
  traversalSource?: string;
  path?: string;
  mimeType?: string;
  rawMode?: boolean;
  timeout?: number;
}

export async function executeQuery(
  connection: ConnectionSettings,
  query: string,
  nodeLimit?: number,
  timeout?: number
): Promise<GraphNode[]> {
  const base = getApiBaseUrl();

  const payload: QueryPayload = {
    host: connection.host,
    port: connection.port,
    query,
    nodeLimit,
    useSSL: connection.useSSL,
    ignoreSSLValidation: connection.ignoreSSLValidation,
    username: connection.username || undefined,
    password: connection.password || undefined,
    traversalSource: connection.traversalSource || undefined,
    path: connection.path || undefined,
    mimeType: connection.mimeType || undefined,
    timeout: timeout && timeout > 0 ? timeout : undefined,
  };

  const res = await fetch(`${base}/api/query`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: res.statusText }));
    throw new Error(err.error || `Query failed: ${res.status}`);
  }

  return res.json();
}
