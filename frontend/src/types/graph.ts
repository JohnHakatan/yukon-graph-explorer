export interface GraphNode {
  id: any;
  label: string;
  properties: Record<string, unknown>;
  edges: GraphEdge[];
}

export interface GraphEdge {
  id: any;
  from: any;
  to: any;
  label: string;
  properties: Record<string, unknown>;
}

export interface ConnectionSettings {
  host: string;
  port: string;
  useSSL: boolean;
  ignoreSSLValidation: boolean;
  username: string;
  password: string;
  traversalSource: string;
  path: string;
  mimeType: string;
}

export interface QueryResult {
  nodes: GraphNode[];
  edges: GraphEdge[];
}
