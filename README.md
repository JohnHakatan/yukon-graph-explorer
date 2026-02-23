# Yukon Graph Explorer

Interactive Gremlin query editor and graph visualization tool. Connect to any Gremlin-compatible graph database (JanusGraph, Neptune, CosmosDB, etc.) and explore your graph visually.

## Architecture

- **Frontend**: React + TypeScript + Vite + Tailwind CSS + Cytoscape.js + CodeMirror 6
- **Backend**: Node.js + Express + TypeScript + Gremlin JS driver
- **Deployment**: Helm chart for Kubernetes with Traefik ingress

## Local Development (Manual Mode)

### Prerequisites

- Node.js 20+
- npm

### Quick Start

```bash
# 1. Install dependencies
cd backend && npm install && cd ..
cd frontend && npm install && cd ..

# 2. Source environment variables
set -a && source local.env && set +a

# 3. Start backend (port 3001)
cd backend && npm run dev &

# 4. Start frontend (port 5173, proxies /api → backend)
cd frontend && npm run dev
```

Or use the Makefile shortcut:

```bash
# Install deps first, then:
make dev
```

Open http://localhost:5173 in your browser.

### Private npm Registry (Optional)

If you use a private npm registry:

```bash
cp .npmrc.example backend/.npmrc
cp .npmrc.example frontend/.npmrc
export NPM_TOKEN=<your-token>
```

## Docker Compose

```bash
# Build and run both services
docker-compose up --build

# Frontend: http://localhost:3000
# Backend:  http://localhost:3001
```

With a private npm registry:

```bash
export NPM_TOKEN=<your-token>
docker-compose up --build
```

## Kubernetes Deployment

### Build & Push Images

```bash
export NPM_TOKEN=<your-registry-token>
make build          # Builds + pushes both images
make build-backend  # Backend only
make build-frontend # Frontend only
```

### Deploy via Helm

```bash
make deploy   # helm upgrade --install
make dry-run  # Preview rendered templates
make status   # Check pod/svc/ingress status
```

### Useful Commands

```bash
make logs-backend    # Tail backend logs
make logs-frontend   # Tail frontend logs
make restart         # Rolling restart both
```

## Features

- **Gremlin Query Editor** — CodeMirror with syntax highlighting, Ctrl+Enter to execute
- **Interactive Graph** — Cytoscape.js canvas with zoom, pan, click-to-inspect
- **Connection Panel** — Host, port, SSL, auth, traversal source, path, MIME type
- **Detail Inspector** — Node/edge properties displayed on selection
- **Query History** — Click to re-run previous queries
- **WSS + Auth** — Secure WebSocket, SSL bypass, SASL username/password
- **GraphSON v3** — Default MIME type for modern Gremlin servers

## Project Structure

```
yukon-graph-explorer/
├── backend/           # Express + Gremlin proxy server
│   ├── src/
│   │   ├── gremlin/   # Client factory + JSON transform
│   │   ├── routes/    # /api/query, /api/health
│   │   ├── config.ts  # Centralized env config
│   │   └── index.ts   # Server entry point
│   └── Dockerfile
├── frontend/          # React + Vite SPA
│   ├── src/
│   │   ├── components/  # UI components
│   │   ├── hooks/       # useGremlinQuery
│   │   ├── lib/         # API client + runtime config
│   │   └── types/       # TypeScript interfaces
│   └── Dockerfile
├── helm/              # K8s Helm chart
├── local.env          # Local dev environment
├── docker-compose.yml # Docker orchestration
└── Makefile           # Build/deploy automation
```
