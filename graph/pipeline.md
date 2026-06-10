# Graph Update Pipeline

```mermaid
flowchart LR
    MD["Markdown File"]
    EXTRACT["Entity Extraction (LLM)"]
    RESOLVE["Entity Resolution"]
    EMBED["Embedding (pgvector)"]
    GRAPH["Knowledge Graph (Neo4j)"]
    MEM["Agent Memory"]
    TASK["Task Generation"]
    EXEC["Execution"]

    MD --> EXTRACT
    EXTRACT --> RESOLVE
    RESOLVE --> EMBED
    EMBED --> GRAPH
    GRAPH --> MEM
    MEM --> TASK
    TASK --> EXEC
    EXEC -.->|feedback| MD
```

## Pipeline Steps

1. **Markdown** → Raw knowledge files in `knowledge/`
2. **Entity Extraction** → LLM extracts entities and relationships
3. **Resolution** → Deduplicate and merge entities
4. **Embedding** → Generate vector embeddings (OpenAI text-embedding-3-small)
5. **Knowledge Graph** → Store entities + relationships in Neo4j
6. **Agent Memory** → Agents query graph for context
7. **Task Generation** → Agents create tasks from insights
8. **Execution** → Tasks flow into project management
