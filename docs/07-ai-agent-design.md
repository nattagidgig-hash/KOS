# KOS — AI Agent Design

## Architecture

```mermaid
graph TB
    USER["User / System Trigger"]
    RUNTIME["Agent Runtime"]
    LLM["LLM Gateway<br/>(OpenAI / Anthropic)"]
    MEM["Agent Memory<br/>(Short + Long Term)"]

    subgraph Tools["Tool Registry"]
        T1["ReadNote"]
        T2["CreateNote"]
        T3["UpdateNote"]
        T4["SearchNotes"]
        T5["GraphQuery"]
        T6["GraphMerge"]
        T7["CreateTask"]
        T8["UpdateTask"]
        T9["ReadProject"]
        T10["GenerateReport"]
    end

    USER --> RUNTIME
    RUNTIME --> LLM
    RUNTIME --> MEM
    RUNTIME --> Tools
    Tools --> DB[("PostgreSQL")]
    Tools --> GRAPH[("Neo4j")]
```

## Agent Types

### Research Agent
- **Purpose**: Deep research on topics using search + graph + LLM
- **Tools**: SearchNotes, GraphQuery, ReadNote, GenerateReport
- **Trigger**: User question or scheduled knowledge review
- **Output**: Research brief with linked sources

### Architect Agent
- **Purpose**: Design system architecture, evaluate trade-offs
- **Tools**: ReadNote, GraphQuery, SearchNotes, CreateNote
- **Trigger**: Architecture decision needed
- **Output**: ADR (Architecture Decision Record)

### Writer Agent
- **Purpose**: Create and refine written content
- **Tools**: ReadNote, CreateNote, UpdateNote, SearchNotes
- **Trigger**: Writing task or content review
- **Output**: Draft or revised document

### Developer Agent
- **Purpose**: Generate code, review PRs, track technical tasks
- **Tools**: ReadNote, GraphQuery, CreateTask, UpdateTask
- **Trigger**: Feature request, bug report, PR review
- **Output**: Task breakdown, code review

### Community Agent
- **Purpose**: Map and analyze people/organization relationships
- **Tools**: GraphQuery, GraphMerge, ReadNote
- **Trigger**: New contact, org update, community health check
- **Output**: Relationship map, engagement summary

## Agent Runtime Protocol

```
1. Receive input + context
2. Load relevant memory (recent runs, user preferences)
3. Construct system prompt with available tools
4. LLM generates reasoning + tool calls (if any)
5. Execute tool calls (validated, sandboxed)
6. Collect results, feed back to LLM
7. Repeat 4-6 until final response
8. Persist run to agent_runs table
9. Update memory store
```

## Tool Definition Template

```ts
interface AgentTool {
  name: string;
  description: string;
  parameters: Record<string, JSONSchema>;
  execute: (args: Record<string, unknown>) => Promise<unknown>;
}

// Example
const ReadNote: AgentTool = {
  name: "read_note",
  description: "Read a note by ID. Returns full content with metadata.",
  parameters: {
    noteId: { type: "string", description: "UUID of the note" },
  },
  execute: async ({ noteId }) => {
    return db.notes.findById(noteId);
  },
};
```

## Memory Architecture

| Type | Duration | Storage | Purpose |
|---|---|---|---|
| **Short-term** | Per-run | In-context (LLM) | Current conversation state |
| **Working** | Session | Redis (TTL) | Active task context |
| **Long-term** | Persistent | PostgreSQL + Neo4j | Facts, preferences, patterns |

## Safety & Guardrails

- All tool calls are logged and rate-limited
- Agents cannot delete data (soft-archive only)
- Write operations require user confirmation for non-trivial changes
- LLM output is validated against schema before persistence
- Token usage tracked per run for cost control
