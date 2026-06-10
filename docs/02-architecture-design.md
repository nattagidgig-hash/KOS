# KOS — Architecture Design

## System Architecture Overview

```mermaid
graph TB
    subgraph Client["Client Layer"]
        WEB["Next.js App<br/>(React, Tailwind, shadcn/ui)"]
    end

    subgraph Edge["Edge Layer"]
        TRPC["tRPC API Router"]
        MWA["Middleware<br/>(Auth, Rate Limit, Logging)"]
    end

    subgraph Services["Service Layer"]
        NOTE["Note Service"]
        SEARCH["Search Service<br/>(pgvector hybrid)"]
        GRAPH["Graph Service<br/>(Neo4j)"]
        AGENT["Agent Service"]
        PROJECT["Project Service"]
        GITHUB["GitHub Integration"]
    end

    subgraph AI["AI Layer"]
        LLM["LLM Gateway<br/>(OpenAI / Anthropic)"]
        EMBED["Embedding Pipeline"]
        AGENTS["Agent Runtime<br/>(Tool-based)"]
    end

    subgraph Storage["Data Layer"]
        PG[("PostgreSQL<br/>(Supabase)<br/>+ pgvector")]
        NEO[("Neo4j<br/>Knowledge Graph")]
        SB["Supabase Storage<br/>(Attachments)"]
        REDIS["Redis<br/>(Cache, Session)"]
    end

    WEB --> |tRPC| TRPC
    TRPC --> MWA
    MWA --> NOTE
    MWA --> SEARCH
    MWA --> GRAPH
    MWA --> AGENT
    MWA --> PROJECT
    MWA --> GITHUB

    NOTE --> PG
    SEARCH --> PG
    GRAPH --> NEO
    PROJECT --> PG

    AGENT --> LLM
    AGENT --> PG
    AGENT --> NEO
    EMBED --> LLM
    EMBED --> PG

    GITHUB --> PG
```

## Data Flow

### Read Path
```
Request → Next.js (RSC) → tRPC → Middleware → Service → Database → Response
```

### Write Path
```
Request → Next.js (API) → tRPC → Middleware → Service → Database → 
  └→ Embedding Pipeline (async) → pgvector
  └→ Graph Update (async) → Neo4j
  └→ Realtime Broadcast → WebSocket
```

### AI Agent Flow
```
User Prompt → Agent Service → Agent Runtime →
  1. Read Knowledge (pgvector + Neo4j)
  2. Reason (LLM)
  3. Act (Tools: CreateNote, UpdateGraph, GenerateTask, etc.)
  4. Return Result
```

## Component Design Principles

- **Separation of concerns** — Each service owns its domain
- **Eventual consistency** — Graph updates are async via job queue
- **tRPC for type safety** — End-to-end types from DB to UI
- **RSC for performance** — Server components for data-heavy pages
- **Agent-as-tool-user** — Agents don't call LLM directly; they use tools

## Scalability Considerations

- PostgreSQL handles structured + vector data (no separate vector DB needed)
- Neo4j scales horizontally for graph traversal heavy workloads
- Agent tasks are queued to prevent LLM API saturation
- CDN for static assets and attachments (Supabase Storage → CDN)
