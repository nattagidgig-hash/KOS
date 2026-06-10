import { z } from "zod";
import { router, protectedProcedure } from "../context";

export const notesRouter = router({
  list: protectedProcedure
    .input(
      z.object({
        limit: z.number().default(50),
        cursor: z.string().optional(),
        tags: z.array(z.string()).optional(),
        archived: z.boolean().default(false),
      }),
    )
    .query(async ({ ctx, input }) => {
      let query = ctx.supabase
        .from("notes")
        .select("*")
        .eq("user_id", ctx.user.id)
        .eq("is_archived", input.archived)
        .order("updated_at", { ascending: false })
        .limit(input.limit);

      if (input.tags && input.tags.length > 0) {
        query = query.contains("tags", input.tags);
      }

      if (input.cursor) {
        query = query.lt("updated_at", input.cursor);
      }

      const { data, error } = await query;
      if (error) throw error;

      return {
        notes: data,
        nextCursor: data.length === input.limit ? data[data.length - 1].updated_at : null,
      };
    }),

  byId: protectedProcedure
    .input(z.object({ noteId: z.string().uuid() }))
    .query(async ({ ctx, input }) => {
      const { data: note, error } = await ctx.supabase
        .from("notes")
        .select("*")
        .eq("id", input.noteId)
        .eq("user_id", ctx.user.id)
        .single();

      if (error) throw error;
      if (!note) throw new Error("Note not found");

      const { data: backlinks } = await ctx.supabase
        .from("wiki_links")
        .select("source_note_id")
        .eq("target_note_id", input.noteId);

      const { data: outlinks } = await ctx.supabase
        .from("wiki_links")
        .select("target_note_id")
        .eq("source_note_id", input.noteId);

      const backlinkIds = (backlinks ?? []).map((l) => l.source_note_id);
      const outlinkIds = (outlinks ?? []).map((l) => l.target_note_id);

      const allIds = [...new Set([...backlinkIds, ...outlinkIds])];

      const { data: linkedNotes } = await ctx.supabase
        .from("notes")
        .select("id, title, tags")
        .in("id", allIds);

      return {
        ...note,
        backlinks: linkedNotes?.filter((n) => backlinkIds.includes(n.id)) ?? [],
        outlinks: linkedNotes?.filter((n) => outlinkIds.includes(n.id)) ?? [],
      };
    }),

  create: protectedProcedure
    .input(
      z.object({
        title: z.string().default(""),
        content: z.string().default(""),
        tags: z.array(z.string()).default([]),
        frontmatter: z.record(z.string(), z.unknown()).optional(),
      }),
    )
    .mutation(async ({ ctx, input }) => {
      const { data, error } = await ctx.supabase
        .from("notes")
        .insert({
          user_id: ctx.user.id,
          title: input.title,
          content: input.content,
          tags: input.tags,
          frontmatter: input.frontmatter ?? {},
        })
        .select()
        .single();

      if (error) throw error;
      return data;
    }),

  update: protectedProcedure
    .input(
      z.object({
        noteId: z.string().uuid(),
        title: z.string().optional(),
        content: z.string().optional(),
        tags: z.array(z.string()).optional(),
        frontmatter: z.record(z.string(), z.unknown()).optional(),
      }),
    )
    .mutation(async ({ ctx, input }) => {
      const { data, error } = await ctx.supabase
        .from("notes")
        .update({
          ...input,
          updated_at: new Date().toISOString(),
        })
        .eq("id", input.noteId)
        .eq("user_id", ctx.user.id)
        .select()
        .single();

      if (error) throw error;
      return data;
    }),

  delete: protectedProcedure
    .input(z.object({ noteId: z.string().uuid() }))
    .mutation(async ({ ctx, input }) => {
      const { error } = await ctx.supabase
        .from("notes")
        .update({ is_archived: true, updated_at: new Date().toISOString() })
        .eq("id", input.noteId)
        .eq("user_id", ctx.user.id);

      if (error) throw error;
      return { success: true };
    }),
});
