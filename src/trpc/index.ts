import { router } from "./context";
import { notesRouter } from "./routers/notes";
import { projectsRouter, tasksRouter } from "./routers/projects";
import { searchRouter } from "./routers/search";
import { agentsRouter } from "./routers/agents";

export const appRouter = router({
  notes: notesRouter,
  projects: projectsRouter,
  tasks: tasksRouter,
  search: searchRouter,
  agents: agentsRouter,
});

export type AppRouter = typeof appRouter;
