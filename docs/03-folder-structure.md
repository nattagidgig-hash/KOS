# KOS — Folder Structure

```
apps/
  web/                              # Next.js application
    app/
      (auth)/                       # Auth routes
        login/
        register/
      (main)/                       # Main app routes
        dashboard/
        notes/                      # Knowledge management
          [noteId]/
        graph/                      # Knowledge graph visualization
        search/                     # Search interface
        projects/                   # Project management
          [projectId]/
            tasks/
            board/
        agents/                     # AI agent interface
        settings/
      api/                          # API routes (Next.js API)
        trpc/                       # tRPC router
    components/
      ui/                           # shadcn/ui components
      layout/                       # Shell, sidebar, navbar
      notes/
      graph/
      search/
      projects/
      agents/
    lib/
      db/                           # Supabase client & queries
      graph/                        # Graph operations
      agents/                       # AI agent client
      search/                       # Search utilities
    hooks/
    stores/                         # Zustand stores
    styles/
    types/                          # TypeScript types
    utils/

packages/
  shared/                           # Shared types and utilities
    types/                          # Database types, API types
    validators/                     # Zod schemas
    constants/                      # Enums, config
  ai-core/                          # AI agent core framework
    agents/                         # Agent definitions
    tools/                          # Agent tool implementations
    llm/                            # LLM client (OpenAI, Anthropic)
    memory/                         # Agent memory management
  graph-engine/                     # Knowledge graph engine
    schema/                         # Entity/relationship types
    operations/                     # CRUD + traversal
    embedding/                      # Vector embedding pipeline

supabase/
  migrations/                       # Database migrations
  seed/                             # Seed data
  functions/                        # Edge functions

docker/
  neo4j/                            # Neo4j configuration
  dev/                              # Dev environment

docs/                               # Documentation
  architecture/
  api/
  agents/
  security/
```

## Key Architecture Decisions

- **Monorepo** (pnpm workspaces) — shared packages for types, AI core, graph engine
- **Next.js App Router** — RSC for performance, API routes for tRPC
- **Supabase** — PostgreSQL + auth + storage + realtime in one
- **tRPC** — End-to-end typesafe APIs
- **Neo4j-compatible** — Graph layer, deployed separately alongside Supabase
