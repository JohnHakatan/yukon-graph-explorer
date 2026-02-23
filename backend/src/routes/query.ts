import { Router, Request, Response, NextFunction } from 'express';
import { createGremlinClient, GremlinConnectionOptions } from '../gremlin/client';
import { nodesToJson, buildProjectionQuery } from '../gremlin/transform';
import { loadConfig } from '../config';

const router = Router();
const config = loadConfig();

interface QueryRequestBody {
  host?: string;
  port?: string;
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

router.post('/query', async (req: Request, res: Response, next: NextFunction) => {
  const body = req.body as QueryRequestBody;

  if (!body.query) {
    res.status(400).json({ error: 'query is required' });
    return;
  }

  const connOpts: GremlinConnectionOptions = {
    host: body.host || config.defaultGremlinHost,
    port: body.port || config.defaultGremlinPort,
    useSSL: body.useSSL,
    ignoreSSLValidation: body.ignoreSSLValidation,
    username: body.username,
    password: body.password,
    traversalSource: body.traversalSource || config.defaultTraversalSource,
    path: body.path || config.defaultGremlinPath,
    mimeType: body.mimeType || config.defaultMimeType,
  };

  const client = createGremlinClient(connOpts);

  try {
    const submitOpts: Record<string, unknown> = {};
    if (body.timeout && body.timeout > 0) {
      submitOpts.evaluationTimeout = body.timeout;
    }

    if (body.rawMode) {
      const result = await client.submit(body.query, submitOpts);
      res.json({ raw: result._items });
    } else {
      const projectionQuery = buildProjectionQuery(body.query, body.nodeLimit);
      const result = await client.submit(projectionQuery, submitOpts);
      res.json(nodesToJson(result._items));
    }
  } catch (err: unknown) {
    let message = 'Query execution failed';
    if (err instanceof Error) {
      message = err.message || message;
      // Handle AggregateError (e.g. multiple connection failures)
      if ('errors' in err && Array.isArray((err as any).errors)) {
        const subMessages = (err as any).errors
          .map((e: Error) => e?.message)
          .filter(Boolean);
        if (subMessages.length > 0) message = subMessages.join('; ');
      }
    } else if (typeof err === 'string') {
      message = err;
    }
    console.error('[query error]', message);
    res.status(500).json({ error: message });
    return;
  } finally {
    try {
      await client.close();
    } catch {
      // ignore close errors
    }
  }
});

router.get('/health', (_req: Request, res: Response) => {
  res.json({ status: 'ok' });
});

export default router;
