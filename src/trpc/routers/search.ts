import { z } from "zod";
import { router, protectedProcedure } from "../context";

export const searchRouter = router({
  fulltext: protectedProcedure
    .input(
      z.object({
        query: z.string(),
        limit: z.number().default(20),
      }),
    )
    .query(async ({ ctx, input }) => {
      const { data, error } = await ctx.supabase.rpc("search_notes_fulltext", {
        search_query: input.query,
        max_results: input.limit,
        user_id_param: ctx.user.id,
      });

      if (error) throw error;
      return data;
    }),

  vector: protectedProcedure
    .input(
      z.object({
        query: z.string(),
        limit: z.number().default(20),
        threshold: z.number().default(0.7),
      }),
    )
    .query(async ({ ctx, input }) => {
      const { data, error } = await ctx.supabase.rpc("search_notes_vector", {
        query_text: input.query,
        match_threshold: input.threshold,
        match_count: input.limit,
        user_id_param: ctx.user.id,
      });

      if (error) throw error;
      return data;
    }),

  hybrid: protectedProcedure
    .input(
      z.object({
        query: z.string(),
        limit: z.number().default(20),
      }),
    )
    .query(async ({ ctx, input }) => {
      const [fulltext, vector] = await Promise.all([
        ctx.supabase.rpc("search_notes_fulltext", {
          search_query: input.query,
          max_results: input.limit,
          user_id_param: ctx.user.id,
        }),
        ctx.supabase.rpc("search_notes_vector", {
          query_text: input.query,
          match_threshold: 0.5,
          match_count: input.limit,
          user_id_param: ctx.user.id,
        }),
      ]);

      const seen = new Set<string>();
      const combined = [
        ...(fulltext.data ?? []).map((r: any) => ({ ...r, match_type: "fulltext" })),
        ...(vector.data ?? []).map((r: any) => ({ ...r, match_type: "vector" })),
      ].filter((r) => {
        if (seen.has(r.id)) return false;
        seen.add(r.id);
        return true;
      });

      return combined.slice(0, input.limit);
    }),
});
