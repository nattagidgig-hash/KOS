# KOS — Feature Matrix

## Phase 0: Foundation

| # | Feature | Area | Dependencies |
|---|---|---|---|
| F01 | Authentication & user management | Platform | None |
| F02 | Markdown note editor | Knowledge | F01 |
| F03 | Wiki links `[[...]]` | Knowledge | F02 |
| F04 | Tags & frontmatter | Knowledge | F02 |
| F05 | Basic CRUD API (notes) | Backend | F01 |
| F06 | Supabase schema + RLS | Backend | F01 |

## Phase 1: Core Knowledge

| # | Feature | Area | Dependencies |
|---|---|---|---|
| F07 | Backlinks panel | Knowledge | F03 |
| F08 | Attachments (Supabase Storage) | Knowledge | F01, F05 |
| F09 | Version history | Knowledge | F05 |
| F10 | Full-text search | Search | F05 |
| F11 | Vector embeddings generation | Search | F05 |
| F12 | pgvector hybrid search | Search | F10, F11 |
| F13 | Similar documents | Search | F11 |

## Phase 2: Knowledge Graph

| # | Feature | Area | Dependencies |
|---|---|---|---|
| F14 | Neo4j integration | Graph | F01 |
| F15 | Entity extraction (AI) | Graph | F11, F14 |
| F16 | Relationship detection (AI) | Graph | F15 |
| F17 | Graph visualization (force-directed) | Graph | F14 |
| F18 | Graph traversal & query | Graph | F14 |
| F19 | Entity resolution / dedup | Graph | F15 |
| F20 | Graph CRUD API | Graph | F14 |

## Phase 3: AI Agents

| # | Feature | Area | Dependencies |
|---|---|---|---|
| F21 | AI agent framework (tool-based) | AI | F01, F05, F14 |
| F22 | Research Agent | AI | F12, F18 |
| F23 | Architect Agent | AI | F12, F18 |
| F24 | Writer Agent | AI | F02 |
| F25 | Developer Agent | AI | F30 |
| F26 | Community Agent | AI | F14, F30 |
| F27 | Agent memory & context | AI | F21 |
| F28 | Agent task generation | AI | F21, F31 |

## Phase 4: Project Management

| # | Feature | Area | Dependencies |
|---|---|---|---|
| F29 | Projects CRUD | PM | F01 |
| F30 | Tasks & milestones | PM | F29 |
| F31 | Kanban board | PM | F30 |
| F32 | Knowledge → project linking | PM | F30, F03 |
| F33 | Issue tracking | PM | F30 |

## Phase 5: GitHub Integration

| # | Feature | Area | Dependencies |
|---|---|---|---|
| F34 | OAuth GitHub login | Platform | F01 |
| F35 | Repo browser | Integration | F34 |
| F36 | Issue/PR sync | Integration | F34 |
| F37 | Commit log viewer | Integration | F34 |
| F38 | ADR (Architecture Decision Records) | Integration | F02, F34 |

## Phase 6: Production Hardening

| # | Feature | Area | Dependencies |
|---|---|---|---|
| F39 | Rate limiting & DDOS protection | Security | All |
| F40 | Audit logging | Security | F01 |
| F41 | Admin panel | Platform | F01 |
| F42 | Multi-user workspaces | Platform | F01 |
| F43 | Export / backup | Platform | All |
| F44 | Performance optimization | Platform | All |
