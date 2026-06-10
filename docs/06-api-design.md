# KOS — API Design

## Conventions

- **Transport**: tRPC (primary) with RESTful concepts
- **Auth**: Bearer token (Supabase JWT) via middleware
- **Pagination**: Cursor-based (`cursor`, `limit`)
- **Errors**: Standardized `{ code, message, details }` shape
- **Real-time**: Supabase Realtime (WebSocket) for live updates

## API Endpoints

### Notes

| Method | Path | Description |
|---|---|---|
| `query` | `note.list` | List notes (paginated, filterable by tags) |
| `query` | `note.byId` | Get single note with backlinks |
| `mutation` | `note.create` | Create note |
| `mutation` | `note.update` | Update note content, title, tags |
| `mutation` | `note.delete` | Soft delete (archive) |
| `query` | `note.versions` | Get version history |
| `query` | `note.backlinks` | Get notes that link to this one |
| `query` | `note.similar` | Get semantically similar notes |

### Search

| Method | Path | Description |
|---|---|---|
| `query` | `search.fulltext` | Full-text search via `to_tsvector` |
| `query` | `search.vector` | Vector similarity search via pgvector |
| `query` | `search.hybrid` | Combined full-text + vector search |
| `query` | `search.concepts` | Search related concepts in graph |

### Graph

| Method | Path | Description |
|---|---|---|
| `query` | `graph.entities` | List graph entities (paginated) |
| `query` | `graph.entityById` | Get entity with relationships |
| `query` | `graph.traverse` | Traverse graph from a node (depth configurable) |
| `query` | `graph.neighbors` | Get direct neighbors of a node |
| `mutation` | `graph.mergeEntity` | Create or update entity |
| `mutation` | `graph.createRelation` | Create relationship between entities |
| `query` | `graph.full` | Get full graph for visualization |

### Projects

| Method | Path | Description |
|---|---|---|
| `query` | `project.list` | List user projects |
| `mutation` | `project.create` | Create project |
| `mutation` | `project.update` | Update project details |
| `mutation` | `project.delete` | Delete project |

### Tasks

| Method | Path | Description |
|---|---|---|
| `query` | `task.list` | List tasks (filter by project/status/assignee) |
| `mutation` | `task.create` | Create task |
| `mutation` | `task.update` | Update task (status, priority, assignee) |
| `mutation` | `task.reorder` | Reorder tasks on Kanban |

### Agents

| Method | Path | Description |
|---|---|---|
| `mutation` | `agent.invoke` | Invoke an agent with a prompt |
| `query` | `agent.runs` | List past agent runs |
| `query` | `agent.runById` | Get agent run details |

### GitHub

| Method | Path | Description |
|---|---|---|
| `query` | `github.repos` | List linked repos |
| `query` | `github.issues` | List repo issues |
| `query` | `github.pulls` | List repo PRs |
| `mutation` | `github.link` | Link a GitHub repo |

## Request/Response Examples

### Note Create

```ts
// Request
mutation note.create({
  title: "Meeting Notes",
  content: "Discussed Q3 roadmap...",
  tags: ["meeting", "roadmap"],
})

// Response
{
  id: "uuid",
  title: "Meeting Notes",
  content: "Discussed Q3 roadmap...",
  tags: ["meeting", "roadmap"],
  createdAt: "2026-06-10T00:00:00Z",
}
```

### Hybrid Search

```ts
// Request
query search.hybrid({
  query: "machine learning architecture",
  limit: 20,
  threshold: 0.7,
})

// Response
{
  results: [
    {
      note: { id, title, excerpt },
      score: 0.92,
      rank: 1,
    },
  ],
}
```
