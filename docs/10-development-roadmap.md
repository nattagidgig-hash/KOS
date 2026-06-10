# KOS — Development Roadmap

## Phase 0: Foundation (Week 1-2)

| Week | Milestone | Deliverables |
|---|---|---|
| W1 | Project scaffold | Monorepo init, Next.js setup, Supabase project, CI/CD |
| W1 | Auth | Supabase Auth integration, login/register pages |
| W2 | Note CRUD | Markdown editor, create/update/delete notes, tags, frontmatter |
| W2 | Database | All migrations run, RLS policies in place |

**Gate**: User can sign up and create notes.

## Phase 1: Core Knowledge (Week 3-4)

| Week | Milestone | Deliverables |
|---|---|---|
| W3 | Wiki links | `[[...]]` parser, backlinks panel, link navigation |
| W3 | Attachments | Supabase Storage, file upload/download |
| W4 | Search | Full-text search, pgvector setup, embedding pipeline |
| W4 | Version history | Note version tracking, diff view |

**Gate**: User can write notes with links, search them, and see history.

## Phase 2: Knowledge Graph (Week 5-6)

| Week | Milestone | Deliverables |
|---|---|---|
| W5 | Neo4j setup | Neo4j deployment, entity CRUD schema |
| W5 | Entity extraction | LLM-powered entity/relationship extraction from notes |
| W6 | Graph visualization | Force-directed graph, click-to-explore |
| W6 | Graph query | Traversal APIs, neighbor queries |

**Gate**: Knowledge graph auto-populates from notes and is visually explorable.

## Phase 3: AI Agents (Week 7-8)

| Week | Milestone | Deliverables |
|---|---|---|
| W7 | Agent runtime | Tool framework, LLM gateway, memory store |
| W7 | Research Agent | Search + graph + LLM for deep research |
| W8 | Writer Agent | Note creation/editing via agent |
| W8 | Agent history | Run logging, cost tracking, replay |

**Gate**: Agents can read, search, and write knowledge.

## Phase 4: Project Management (Week 9-10)

| Week | Milestone | Deliverables |
|---|---|---|
| W9 | Projects & milestones | CRUD, project page |
| W9 | Tasks | Full task CRUD with status/priority/assignee |
| W10 | Kanban board | Drag-and-drop, link tasks to notes |
| W10 | Agent → Task | Agent can generate tasks from knowledge |

**Gate**: User can run projects and agents generate tasks from insights.

## Phase 5: GitHub Integration (Week 11-12)

| Week | Milestone | Deliverables |
|---|---|---|
| W11 | GitHub OAuth | Login + repo linking |
| W11 | Issue/PR sync | Sync GitHub issues and PRs into KOS |
| W12 | ADR support | Architecture Decision Records as note type |
| W12 | Commit viewer | Browse commits linked to knowledge |

**Gate**: GitHub workflow is visible and linkable from within KOS.

## Phase 6: Production (Week 13-14)

| Week | Milestone | Deliverables |
|---|---|---|
| W13 | Performance | Query optimization, caching, CDN |
| W13 | Admin panel | User management, system health |
| W14 | Hardening | Rate limiting, audit log review, load testing |
| W14 | Launch | Documentation, deployment, monitoring |

**Gate**: System is production-ready and deployed.

## Dependency Graph

```mermaid
graph LR
    F0["Phase 0<br/>Foundation"] --> F1["Phase 1<br/>Core Knowledge"]
    F1 --> F2["Phase 2<br/>Knowledge Graph"]
    F2 --> F3["Phase 3<br/>AI Agents"]
    F1 --> F4["Phase 4<br/>Project Mgmt"]
    F4 --> F5["Phase 5<br/>GitHub"]
    F3 --> F5
    F0 --> F6["Phase 6<br/>Production"]
    F5 --> F6
```

## Key Technical Decisions

| Decision | Choice | Rationale |
|---|---|---|
| Monorepo | pnpm workspaces | Shared types, AI core, graph engine |
| API | tRPC | End-to-end type safety |
| Database | Supabase (PostgreSQL) | Auth, DB, storage, realtime in one |
| Vector | pgvector | No separate vector DB needed |
| Graph | Neo4j | Dedicated graph traversal performance |
| AI | OpenAI + Anthropic | Multi-model flexibility |
| Deployment | Vercel | Edge functions, CDN, preview deploys |
