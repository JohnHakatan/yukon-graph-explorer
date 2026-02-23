import * as gremlin from 'gremlin';
import { URL } from 'url';

export interface GremlinConnectionOptions {
  host: string;
  port?: string;
  useSSL?: boolean;
  ignoreSSLValidation?: boolean;
  username?: string;
  password?: string;
  traversalSource?: string;
  path?: string;
  mimeType?: string;
}

export function buildGremlinUrl(opts: GremlinConnectionOptions): string {
  const finalPath = (opts.path || '/gremlin').startsWith('/')
    ? opts.path || '/gremlin'
    : `/${opts.path}`;

  if (/^wss?:\/\//i.test(opts.host)) {
    const u = new URL(opts.host);
    if ((!u.pathname || u.pathname === '/') && finalPath) {
      u.pathname = finalPath;
    }
    if ((!u.port || u.port === '') && opts.port) {
      u.port = String(opts.port);
    }
    return u.toString();
  }

  const protocol = opts.useSSL ? 'wss' : 'ws';
  const portPart = opts.port ? `:${opts.port}` : '';
  return `${protocol}://${opts.host}${portPart}${finalPath}`;
}

export function createGremlinClient(
  opts: GremlinConnectionOptions
): any {
  const url = buildGremlinUrl(opts);
  const finalTraversalSource = opts.traversalSource || 'g';
  const finalMimeType = opts.mimeType || 'application/vnd.gremlin-v3.0+json';

  const clientOptions: Record<string, unknown> = {
    traversalSource: finalTraversalSource,
    mimeType: finalMimeType,
  };

  if (opts.ignoreSSLValidation) {
    clientOptions.rejectUnauthorized = false;
  }

  if (opts.username && opts.password) {
    clientOptions.authenticator =
      new gremlin.driver.auth.PlainTextSaslAuthenticator(
        opts.username,
        opts.password
      );
  }

  return new gremlin.driver.Client(url, clientOptions);
}
