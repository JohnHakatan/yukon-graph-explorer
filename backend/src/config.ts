export interface AppConfig {
  port: number;
  corsOrigin: string;
  defaultGremlinHost: string;
  defaultGremlinPort: string;
  defaultTraversalSource: string;
  defaultGremlinPath: string;
  defaultMimeType: string;
  nodeEnv: string;
}

export function loadConfig(): AppConfig {
  return {
    port: parseInt(process.env.PORT || '3001', 10),
    corsOrigin: process.env.CORS_ORIGIN || '*',
    defaultGremlinHost: process.env.GREMLIN_HOST || 'localhost',
    defaultGremlinPort: process.env.GREMLIN_PORT || '8182',
    defaultTraversalSource: process.env.GREMLIN_TRAVERSAL_SOURCE || 'g',
    defaultGremlinPath: process.env.GREMLIN_PATH || '/gremlin',
    defaultMimeType: process.env.GREMLIN_MIME_TYPE || 'application/vnd.gremlin-v3.0+json',
    nodeEnv: process.env.NODE_ENV || 'development',
  };
}
