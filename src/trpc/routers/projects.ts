import { z } from "zod";
import { router, protectedProcedure } from "../context";

export const projectsRouter = router({
  list: protectedProcedure.query(async ({ ctx }) => {
    const { data, error } = await ctx.supabase
      .from("projects")
      .select("*")
      .eq("user_id", ctx.user.id)
      .order("updated_at", { ascending: false });

    if (error) throw error;
    return data;
  }),

  byId: protectedProcedure
    .input(z.object({ projectId: z.string().uuid() }))
    .query(async ({ ctx, input }) => {
      const { data: project, error } = await ctx.supabase
        .from("projects")
        .select("*")
        .eq("id", input.projectId)
        .eq("user_id", ctx.user.id)
        .single();

      if (error) throw error;

      const { data: tasks } = await ctx.supabase
        .from("tasks")
        .select("*")
        .eq("project_id", input.projectId)
        .order("position");

      return { ...project, tasks: tasks ?? [] };
    }),

  create: protectedProcedure
    .input(
      z.object({
        name: z.string(),
        description: z.string().optional(),
      }),
    )
    .mutation(async ({ ctx, input }) => {
      const { data, error } = await ctx.supabase
        .from("projects")
        .insert({ user_id: ctx.user.id, ...input })
        .select()
        .single();

      if (error) throw error;
      return data;
    }),

  update: protectedProcedure
    .input(
      z.object({
        projectId: z.string().uuid(),
        name: z.string().optional(),
        description: z.string().optional(),
        status: z.enum(["active", "paused", "completed", "archived"]).optional(),
      }),
    )
    .mutation(async ({ ctx, input }) => {
      const { projectId, ...updates } = input;
      const { data, error } = await ctx.supabase
        .from("projects")
        .update(updates)
        .eq("id", projectId)
        .eq("user_id", ctx.user.id)
        .select()
        .single();

      if (error) throw error;
      return data;
    }),
});

export const tasksRouter = router({
  list: protectedProcedure
    .input(
      z.object({
        projectId: z.string().uuid().optional(),
        status: z.enum(["backlog", "todo", "in_progress", "done", "cancelled"]).optional(),
      }),
    )
    .query(async ({ ctx, input }) => {
      let query = ctx.supabase
        .from("tasks")
        .select("*")
        .order("position");

      if (input.projectId) query = query.eq("project_id", input.projectId);
      if (input.status) query = query.eq("status", input.status);

      const { data, error } = await query;
      if (error) throw error;
      return data;
    }),

  create: protectedProcedure
    .input(
      z.object({
        project_id: z.string().uuid(),
        title: z.string(),
        description: z.string().optional(),
        priority: z.enum(["low", "medium", "high", "urgent"]).default("medium"),
        note_id: z.string().uuid().optional(),
      }),
    )
    .mutation(async ({ ctx, input }) => {
      const { data, error } = await ctx.supabase
        .from("tasks")
        .insert(input)
        .select()
        .single();

      if (error) throw error;
      return data;
    }),

  update: protectedProcedure
    .input(
      z.object({
        taskId: z.string().uuid(),
        status: z.enum(["backlog", "todo", "in_progress", "done", "cancelled"]).optional(),
        priority: z.enum(["low", "medium", "high", "urgent"]).optional(),
        title: z.string().optional(),
        position: z.number().optional(),
      }),
    )
    .mutation(async ({ ctx, input }) => {
      const { taskId, ...updates } = input;
      const { data, error } = await ctx.supabase
        .from("tasks")
        .update(updates)
        .eq("id", taskId)
        .select()
        .single();

      if (error) throw error;
      return data;
    }),
});
