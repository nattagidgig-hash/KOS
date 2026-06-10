export interface Note {
  id: string;
  user_id: string;
  title: string;
  content: string;
  frontmatter: Record<string, unknown>;
  tags: string[];
  embedding?: number[];
  parent_id?: string;
  is_archived: boolean;
  created_at: string;
  updated_at: string;
}

export interface WikiLink {
  id: string;
  source_note_id: string;
  target_note_id: string;
  alias?: string;
}

export interface Project {
  id: string;
  user_id: string;
  name: string;
  description?: string;
  status: "active" | "paused" | "completed" | "archived";
  created_at: string;
  updated_at: string;
}

export interface Task {
  id: string;
  project_id: string;
  milestone_id?: string;
  note_id?: string;
  title: string;
  description?: string;
  status: "backlog" | "todo" | "in_progress" | "done" | "cancelled";
  priority: "low" | "medium" | "high" | "urgent";
  position: number;
  assignee_id?: string;
  due_date?: string;
  created_at: string;
  updated_at: string;
}

export interface GraphEntity {
  id: string;
  entity_type: "Concept" | "Project" | "Person" | "Organization" | "Document" | "Task";
  label: string;
  properties: Record<string, unknown>;
  source_note_id?: string;
}

export interface AgentRun {
  id: string;
  user_id: string;
  agent_type: string;
  input: unknown;
  output: unknown;
  tools_used: string[];
  tokens_used: number;
  duration_ms: number;
  status: "running" | "completed" | "failed";
  created_at: string;
}

export type NoteWithBacklinks = Note & {
  backlinks: Note[];
  outlinks: Note[];
};
