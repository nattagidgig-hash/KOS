# KOS — Security Design

## Authentication

- **Provider**: Supabase Auth
- **Methods**: Email/password + OAuth (GitHub, Google)
- **Tokens**: Short-lived JWT (1 hour) + refresh token (30 days)
- **MFA**: Optional TOTP for sensitive operations

## Authorization

### Row Level Security (RLS)

All PostgreSQL tables have RLS enabled. Policies follow the **owner-read, owner-write** model:

```sql
-- Default: user can only access own resources
CREATE POLICY resource_owner ON notes
  FOR ALL USING (user_id = auth.uid());

-- Tasks: owner of parent project + assignee
CREATE POLICY task_access ON tasks
  FOR SELECT USING (
    project_id IN (SELECT id FROM projects WHERE user_id = auth.uid())
    OR assignee_id = auth.uid()
  );
```

### Graph Access

Neo4j is accessed through the API layer only — no direct client access. All graph queries are authenticated and scoped to the user's entities.

## Data Protection

### Encryption

| Layer | Mechanism |
|---|---|
| **In Transit** | TLS 1.3 (all endpoints) |
| **At Rest (DB)** | AES-256 (PostgreSQL TDE) |
| **At Rest (Storage)** | Server-side encryption (Supabase Storage) |
| **Secrets** | Environment variables via Vercel |

### Sensitive Data Handling
- No PII in logs or agent traces
- User emails are stored hashed for analytics
- API keys for external services stored in Supabase Vault

## API Security

- **Rate Limiting**: 100 req/min per user (burst 200), 1000 req/min per IP
- **CORS**: Restricted to production domain only
- **Content Security**: Helmet.js headers on all responses
- **Input Validation**: Zod schemas on every tRPC endpoint
- **SQL Injection**: Prevented by parameterized queries (Supabase client)

## Agent Security

- Agent tool execution is sandboxed (no shell access, no file writes)
- LLM calls include system-level safety prompts
- Tool output is sanitized before returning to LLM
- Agent runs are immutable (logged, cannot be deleted)

## Secrets Management

```
Vercel Environment Variables
  └── SUPABASE_URL
  └── SUPABASE_SERVICE_KEY
  └── OPENAI_API_KEY
  └── ANTHROPIC_API_KEY
  └── NEO4J_URI / NEO4J_PASSWORD
  └── GITHUB_CLIENT_ID / GITHUB_CLIENT_SECRET
```

No secrets in code, no secrets in client bundle.

## Audit Logging

```sql
CREATE TABLE audit_logs (
  id            UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id       UUID REFERENCES users(id),
  action        TEXT NOT NULL,
  resource_type TEXT NOT NULL,
  resource_id   UUID,
  details       JSONB,
  ip_address    INET,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT now()
);
```

All mutations (create, update, delete) on notes, projects, tasks, and graph entities are logged. Audit logs are append-only with database-level restrictions on deletion.
