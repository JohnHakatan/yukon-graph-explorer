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

function mapToObj(inputMap: Map<string, unknown>): Record<string, unknown> {
  const obj: Record<string, unknown> = {};
  inputMap.forEach((value, key) => {
    obj[key] = value;
  });
  return obj;
}

// Exact copy of gremlin-visualizer's edgesToJson
function edgesToJson(edgeList: Map<string, unknown>[]): GraphEdge[] {
  return edgeList.map((edge) => ({
    id: typeof edge.get('id') !== 'string' ? JSON.stringify(edge.get('id')) : edge.get('id'),
    from: edge.get('from'),
    to: edge.get('to'),
    label: edge.get('label') as string,
    properties: mapToObj(edge.get('properties') as Map<string, unknown>),
  }));
}

// Exact copy of gremlin-visualizer's nodesToJson
export function nodesToJson(nodeList: Map<string, unknown>[]): GraphNode[] {
  return nodeList.map((node) => ({
    id: node.get('id'),
    label: node.get('label') as string,
    properties: mapToObj(node.get('properties') as Map<string, unknown>),
    edges: edgesToJson(node.get('edges') as Map<string, unknown>[]),
  }));
}

export function buildProjectionQuery(query: string, nodeLimit?: number): string {
  const alreadyHasLimit = /\.limit\s*\(/i.test(query);
  const nodeLimitClause =
    !alreadyHasLimit && nodeLimit && !isNaN(nodeLimit) && nodeLimit > 0 ? `.limit(${nodeLimit})` : '';

  return (
    `${query}${nodeLimitClause}` +
    `.dedup().as('node')` +
    `.project('id', 'label', 'properties', 'edges')` +
    `.by(__.id())` +
    `.by(__.label())` +
    `.by(__.valueMap().by(__.unfold()))` +
    `.by(__.bothE()` +
    `.project('id', 'from', 'to', 'label', 'properties')` +
    `.by(__.id())` +
    `.by(__.outV().id())` +
    `.by(__.inV().id())` +
    `.by(__.label())` +
    `.by(__.valueMap().by(__.unfold()))` +
    `.fold())`
  );
}
