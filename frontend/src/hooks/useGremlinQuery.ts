import { useState, useCallback, useRef } from 'react';
import { executeQuery } from '../lib/api';
import type { GraphNode, GraphEdge, ConnectionSettings } from '../types/graph';

interface UseGremlinQueryReturn {
  nodes: GraphNode[];
  edges: GraphEdge[];
  loading: boolean;
  error: string | null;
  runQuery: (query: string, nodeLimit?: number, timeout?: number) => Promise<void>;
  clearGraph: () => void;
}

export function useGremlinQuery(
  connection: ConnectionSettings
): UseGremlinQueryReturn {
  const [nodes, setNodes] = useState<GraphNode[]>([]);
  const [rawEdges, setRawEdges] = useState<GraphEdge[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const connectionRef = useRef(connection);
  connectionRef.current = connection;


  const runQuery = useCallback(
    async (query: string, nodeLimit?: number, timeout?: number) => {
      setLoading(true);
      setError(null);
      try {
        const result = await executeQuery(connectionRef.current, query, nodeLimit, timeout);
        const allEdges: GraphEdge[] = [];
        result.forEach((node) => {
          node.edges.forEach((edge) => {
            allEdges.push(edge);
          });
        });

        setNodes((prev) => {
          const existingIds = new Set(prev.map((n) => n.id));
          const newNodes = result.filter((n) => !existingIds.has(n.id));
          return [...prev, ...newNodes];
        });

        setRawEdges((prev) => {
          const existingIds = new Set(prev.map((e) => String(e.id)));
          const newEdges = allEdges.filter((e) => !existingIds.has(String(e.id)));
          // Deduplicate within the batch itself (bothE returns same edge from both endpoints)
          const seen = new Set<string>();
          const uniqueNew = newEdges.filter((e) => {
            const key = String(e.id);
            if (seen.has(key)) return false;
            seen.add(key);
            return true;
          });
          return [...prev, ...uniqueNew];
        });
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'Query execution failed';
        setError(msg);
      } finally {
        setLoading(false);
      }
    },
    []
  );

  const clearGraph = useCallback(() => {
    setNodes([]);
    setRawEdges([]);
    setError(null);
  }, []);

  return { nodes, edges: rawEdges, loading, error, runQuery, clearGraph };
}
