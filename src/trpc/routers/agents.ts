import { z } from "zod";
import { router, protectedProcedure } from "../context";

export const agentsRouter = router({
  invoke: protectedProcedure
    .input(
      z.object({
        agent_type: z.enum(["research", "architect", "writer", "developer", "community"]),
        prompt: z.string(),
      }),
    )
    .mutation(async ({ ctx, input }) => {
      const startTime = Date.now();

      const { data: run, error: runError } = await ctx.supabase
        .from("agent_runs")
        .insert({
          user_id: ctx.user.id,
          agent_type: input.agent_type,
          input: { prompt: input.prompt },
          status: "running",
        })
        .select()
        .single();

      if (runError) throw runError;

      try {
        const response = await fetch(`${process.env.NEXT_PUBLIC_APP_URL}/api/agents/execute`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${process.env.AGENT_INTERNAL_SECRET}`,
          },
          body: JSON.stringify({
            runId: run.id,
            agentType: input.agent_type,
            prompt: input.prompt,
            userId: ctx.user.id,
          }),
        });

        const result = await response.json();

        const { error: updateError } = await ctx.supabase
          .from("agent_runs")
          .update({
            output: result,
            status: "completed",
            duration_ms: Date.now() - startTime,
            tokens_used: result.tokens_used ?? 0,
            tools_used: result.tools_used ?? [],
          })
          .eq("id", run.id);

        if (updateError) throw updateError;

        return { runId: run.id, ...result };
      } catch (err) {
        await ctx.supabase
          .from("agent_runs")
          .update({
            status: "failed",
            output: { error: String(err) },
            duration_ms: Date.now() - startTime,
          })
          .eq("id", run.id);

        throw err;
      }
    }),

  runs: protectedProcedure
    .input(z.object({ limit: z.number().default(20) }))
    .query(async ({ ctx, input }) => {
      const { data, error } = await ctx.supabase
        .from("agent_runs")
        .select("*")
        .eq("user_id", ctx.user.id)
        .order("created_at", { ascending: false })
        .limit(input.limit);

      if (error) throw error;
      return data;
    }),
});
