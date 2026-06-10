# KOS — Knowledge Graph Schema (Neo4j-compatible)

## Entity Types

| Entity Type | Label | Description |
|---|---|---|
| Concept | `:Concept` | Abstract idea, topic, domain |
| Project | `:Project` | Active or archived project |
| Person | `:Person` | Individual (internal or external) |
| Organization | `:Organization` | Company, team, community |
| Document | `:Document` | Note, file, external reference |
| Task | `:Task` | Actionable item |

## Relationship Types

| Type | Direction | Description |
|---|---|---|
| `RELATED_TO` | Undirected | Semantic similarity or association |
| `DEPENDS_ON` | Directed A → B | A requires B to exist/complete |
| `CREATED_BY` | Directed → Person/Org | Entity was created by this agent |
| `BELONGS_TO` | Directed → Project/Org | Entity is part of this grouping |
| `REFERENCES` | Directed → Document | Entity cites or refers to this document |
| `DERIVED_FROM` | Directed → Entity | Entity was generated or extracted from source |

## Neo4j Schema (Cypher)

```cypher
CREATE CONSTRAINT entity_id IF NOT EXISTS FOR (n:Entity) REQUIRE n.id IS UNIQUE;
CREATE CONSTRAINT concept_name IF NOT EXISTS FOR (n:Concept) REQUIRE n.name IS UNIQUE;
CREATE INDEX entity_type_idx IF NOT EXISTS FOR (n:Entity) ON (n.type);
CREATE INDEX entity_embedding_idx IF NOT EXISTS FOR (n:Entity) ON (n.embedding);
```

## Node Properties

```cypher
CREATE (n:Concept {
  id: "uuid",
  name: "string",
  description: "string",
  embedding: list<float>,   // 1536-dim vector
  source_note_id: "uuid",
  created_at: "datetime",
  updated_at: "datetime",
  metadata: "map"            // flexible key-value
})
```

All entity types share this base property shape. Type-specific properties go in `metadata`.

## Graph Operations

### Create Entity

```cypher
MERGE (n:Concept {id: $id})
ON CREATE SET n += $properties
```

### Create Relationship

```cypher
MATCH (a:Entity {id: $sourceId})
MATCH (b:Entity {id: $targetId})
MERGE (a)-[r:RELATED_TO]->(b)
SET r.weight = $weight, r.created_at = timestamp()
```

### Traverse (k-nearest)

```cypher
MATCH (a:Entity {id: $startId})-[r*1..3]-(b:Entity)
RETURN DISTINCT b, r
ORDER BY r.weight DESC
LIMIT 50
```

### Similarity Search (via embedding)

```cypher
MATCH (n:Entity)
WHERE n.embedding IS NOT NULL
WITH n, gds.similarity.cosine(n.embedding, $queryEmbedding) AS score
ORDER BY score DESC
LIMIT 10
RETURN n, score
```

## Graph Update Pipeline

```mermaid
flowchart LR
    NOTE["Note Created/Updated"]
    EXTRACT["Entity Extraction (LLM)"]
    RESOLVE["Entity Resolution (Dedup)"]
    RELATION["Relationship Detection (LLM)"]
    EMBED["Embedding Generation"]
    WRITE["Neo4j Write"]
    SYNC["Shadow Table Sync"]

    NOTE --> EXTRACT
    EXTRACT --> RESOLVE
    RESOLVE --> RELATION
    RELATION --> EMBED
    EMBED --> WRITE
    WRITE --> SYNC
```

## Entity Extraction Strategy

When a note is created or updated, an LLM call extracts:

1. **Entities** mentioned (people, concepts, orgs, projects)
2. **Relationships** between them
3. **Confidence scores** for each extraction

The pipeline then resolves duplicates (same entity from different notes), merges properties, and updates the graph asynchronously via a job queue.
