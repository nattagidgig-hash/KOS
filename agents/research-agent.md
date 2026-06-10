# Research Agent

**Purpose**: Deep research on topics using search + graph + LLM

## Tools
- `search_notes(query, limit)` — full-text + vector search
- `read_note(noteId)` — get full note content
- `query_graph(entityId, depth)` — traverse knowledge graph
- `query_graph_similar(embedding, limit)` — vector similarity search
- `generate_report(sections)` — compile research brief

## Triggers
- User asks a research question
- Scheduled knowledge review
- New document added to knowledge base

## Output
Research brief with:
- Summary of findings
- Linked sources (notes, entities)
- Confidence scores per claim
- Unanswered questions for follow-up
