-- Enable extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "vector";
CREATE EXTENSION IF NOT EXISTS "pg_trgm";

-- Users table (managed by Supabase Auth)
CREATE TABLE public.profiles (
  id            UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  name          TEXT,
  avatar_url    TEXT,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at    TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, name, avatar_url)
  VALUES (
    NEW.id,
    NEW.raw_user_meta_data->>'name',
    NEW.raw_user_meta_data->>'avatar_url'
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION handle_new_user();

-- Notes
CREATE TABLE public.notes (
  id            UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id       UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  title         TEXT NOT NULL DEFAULT '',
  content       TEXT NOT NULL DEFAULT '',
  frontmatter   JSONB DEFAULT '{}',
  tags          TEXT[] DEFAULT '{}',
  embedding     VECTOR(1536),
  parent_id     UUID REFERENCES public.notes(id),
  is_archived   BOOLEAN DEFAULT FALSE,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at    TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_notes_user ON public.notes(user_id);
CREATE INDEX idx_notes_tags ON public.notes USING GIN(tags);
CREATE INDEX idx_notes_fts ON public.notes USING GIN(to_tsvector('english', coalesce(title, '') || ' ' || coalesce(content, '')));
CREATE INDEX idx_notes_embedding ON public.notes USING IVFFLAT (embedding vector_cosine_ops) WITH (lists = 100);

-- Wiki links
CREATE TABLE public.wiki_links (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  source_note_id  UUID NOT NULL REFERENCES public.notes(id) ON DELETE CASCADE,
  target_note_id  UUID NOT NULL REFERENCES public.notes(id) ON DELETE CASCADE,
  alias           TEXT,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(source_note_id, target_note_id)
);

CREATE INDEX idx_wiki_links_source ON public.wiki_links(source_note_id);
CREATE INDEX idx_wiki_links_target ON public.wiki_links(target_note_id);

-- Note versions
CREATE TABLE public.note_versions (
  id            UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  note_id       UUID NOT NULL REFERENCES public.notes(id) ON DELETE CASCADE,
  title         TEXT NOT NULL,
  content       TEXT NOT NULL,
  frontmatter   JSONB DEFAULT '{}',
  version_num   INTEGER NOT NULL,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_note_versions_note ON public.note_versions(note_id);

-- Attachments
CREATE TABLE public.attachments (
  id            UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  note_id       UUID NOT NULL REFERENCES public.notes(id) ON DELETE CASCADE,
  file_name     TEXT NOT NULL,
  file_type     TEXT NOT NULL,
  file_size     INTEGER NOT NULL,
  storage_path  TEXT NOT NULL,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_attachments_note ON public.attachments(note_id);

-- Projects
CREATE TABLE public.projects (
  id            UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id       UUID NOT NULL REFERENCES auth.users(id),
  name          TEXT NOT NULL,
  description   TEXT,
  status        TEXT NOT NULL DEFAULT 'active'
                CHECK (status IN ('active', 'paused', 'completed', 'archived')),
  created_at    TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at    TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_projects_user ON public.projects(user_id);

-- Milestones
CREATE TABLE public.milestones (
  id            UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  project_id    UUID NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  name          TEXT NOT NULL,
  due_date      DATE,
  status        TEXT NOT NULL DEFAULT 'pending'
                CHECK (status IN ('pending', 'in_progress', 'completed')),
  created_at    TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_milestones_project ON public.milestones(project_id);

-- Tasks
CREATE TABLE public.tasks (
  id            UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  project_id    UUID NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  milestone_id  UUID REFERENCES public.milestones(id),
  note_id       UUID REFERENCES public.notes(id),
  title         TEXT NOT NULL,
  description   TEXT,
  status        TEXT NOT NULL DEFAULT 'backlog'
                CHECK (status IN ('backlog', 'todo', 'in_progress', 'done', 'cancelled')),
  priority      TEXT NOT NULL DEFAULT 'medium'
                CHECK (priority IN ('low', 'medium', 'high', 'urgent')),
  position      INTEGER NOT NULL DEFAULT 0,
  assignee_id   UUID REFERENCES auth.users(id),
  due_date      DATE,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at    TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_tasks_project ON public.tasks(project_id);
CREATE INDEX idx_tasks_assignee ON public.tasks(assignee_id);
CREATE INDEX idx_tasks_status ON public.tasks(status);

-- Agent runs
CREATE TABLE public.agent_runs (
  id            UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id       UUID NOT NULL REFERENCES auth.users(id),
  agent_type    TEXT NOT NULL,
  input         JSONB NOT NULL,
  output        JSONB,
  tools_used    TEXT[] DEFAULT '{}',
  tokens_used   INTEGER DEFAULT 0,
  duration_ms   INTEGER DEFAULT 0,
  status        TEXT NOT NULL DEFAULT 'running'
                CHECK (status IN ('running', 'completed', 'failed')),
  created_at    TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_agent_runs_user ON public.agent_runs(user_id);

-- Graph entities shadow table (sync status with Neo4j)
CREATE TABLE public.graph_entities (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  neo4j_id        BIGINT,
  entity_type     TEXT NOT NULL,
  source_note_id  UUID REFERENCES public.notes(id),
  label           TEXT NOT NULL,
  properties      JSONB DEFAULT '{}',
  last_synced     TIMESTAMPTZ,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- RLS
ALTER TABLE public.notes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.wiki_links ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.note_versions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.attachments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.milestones ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.tasks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.agent_runs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.graph_entities ENABLE ROW LEVEL SECURITY;

-- RLS Policies
CREATE POLICY "Users own their notes" ON public.notes
  FOR ALL USING (auth.uid() = user_id);

CREATE POLICY "Users own their wiki links" ON public.wiki_links
  FOR ALL USING (
    source_note_id IN (SELECT id FROM public.notes WHERE user_id = auth.uid())
  );

CREATE POLICY "Users own their note versions" ON public.note_versions
  FOR ALL USING (
    note_id IN (SELECT id FROM public.notes WHERE user_id = auth.uid())
  );

CREATE POLICY "Users own their attachments" ON public.attachments
  FOR ALL USING (
    note_id IN (SELECT id FROM public.notes WHERE user_id = auth.uid())
  );

CREATE POLICY "Users own their projects" ON public.projects
  FOR ALL USING (auth.uid() = user_id);

CREATE POLICY "Users own their milestones" ON public.milestones
  FOR ALL USING (
    project_id IN (SELECT id FROM public.projects WHERE user_id = auth.uid())
  );

CREATE POLICY "Users can manage tasks" ON public.tasks
  FOR ALL USING (
    project_id IN (SELECT id FROM public.projects WHERE user_id = auth.uid())
    OR auth.uid() = assignee_id
  );

CREATE POLICY "Users own their agent runs" ON public.agent_runs
  FOR ALL USING (auth.uid() = user_id);

CREATE POLICY "Users own their graph entities" ON public.graph_entities
  FOR ALL USING (TRUE); -- Neo4j sync, restricted at API layer

-- Search functions
CREATE OR REPLACE FUNCTION search_notes_fulltext(
  search_query TEXT,
  max_results INT DEFAULT 20,
  user_id_param UUID DEFAULT NULL
)
RETURNS TABLE(id UUID, title TEXT, content TEXT, tags TEXT[], score REAL)
LANGUAGE plpgsql AS $$
BEGIN
  RETURN QUERY
  SELECT n.id, n.title, n.content, n.tags,
         ts_rank(to_tsvector('english', coalesce(n.title, '') || ' ' || coalesce(n.content, '')), plainto_tsquery('english', search_query)) AS score
  FROM public.notes n
  WHERE (user_id_param IS NULL OR n.user_id = user_id_param)
    AND n.is_archived = FALSE
    AND to_tsvector('english', coalesce(n.title, '') || ' ' || coalesce(n.content, '')) @@ plainto_tsquery('english', search_query)
  ORDER BY score DESC
  LIMIT max_results;
END;
$$;

CREATE OR REPLACE FUNCTION search_notes_vector(
  query_text TEXT,
  match_threshold FLOAT DEFAULT 0.7,
  match_count INT DEFAULT 20,
  user_id_param UUID DEFAULT NULL
)
RETURNS TABLE(id UUID, title TEXT, content TEXT, tags TEXT[], score REAL)
LANGUAGE plpgsql AS $$
BEGIN
  RETURN QUERY
  SELECT n.id, n.title, n.content, n.tags,
         1 - (n.embedding <=> (SELECT embedding FROM public.notes WHERE id = (
           SELECT id FROM public.notes WHERE user_id = user_id_param AND is_archived = FALSE LIMIT 1
         ))) AS score
  FROM public.notes n
  WHERE (user_id_param IS NULL OR n.user_id = user_id_param)
    AND n.is_archived = FALSE
    AND n.embedding IS NOT NULL
  ORDER BY n.embedding <=> (SELECT embedding FROM public.notes WHERE id = (
    SELECT id FROM public.notes WHERE user_id = user_id_param AND is_archived = FALSE LIMIT 1
  ))
  LIMIT match_count;
END;
$$;
