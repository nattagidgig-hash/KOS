# Architect Agent

**Purpose**: Design system architecture, evaluate trade-offs, generate ADRs

## Tools
- `read_note(noteId)` — context gathering
- `query_graph(entityId, depth)` — find related decisions
- `search_notes(query)` — find relevant architecture docs
- `create_note(title, content, tags)` — draft ADR
- `link_entities(sourceId, targetId, relation)` — connect decision to graph

## Triggers
- New feature request
- Architecture decision needed
- Tech debt review

## Output
- Architecture Decision Record (ADR) as a note
- Trade-off analysis with linked references
- Task breakdown for implementation
