import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

const AGENT_SYSTEM_PROMPTS: Record<string, string> = {
  research: `You are a Research Agent in a Knowledge Operating System.
Your tools: search_notes, read_note, query_graph, generate_report.
Always cite sources and link findings to existing knowledge.`,
  architect: `You are an Architect Agent.
Your tools: read_note, search_notes, create_note, query_graph.
Evaluate trade-offs and produce Architecture Decision Records.`,
  writer: `You are a Writer Agent.
Your tools: read_note, create_note, update_note, search_notes.
Focus on clarity, structure, and linking to related knowledge.`,
  developer: `You are a Developer Agent.
Your tools: read_note, search_notes, create_task, update_task.
Break down work into actionable tasks linked to knowledge.`,
  community: `You are a Community Agent.
Your tools: query_graph, merge_entity, read_note.
Map relationships between people, organizations, and projects.`,
};

export async function POST(request: Request) {
  const authHeader = request.headers.get("authorization");
  if (authHeader !== `Bearer ${process.env.AGENT_INTERNAL_SECRET}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json();
  const { runId, agentType, prompt, userId } = body;

  if (!runId || !agentType || !prompt || !userId) {
    return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
  }

  const supabase = await createClient();

  const { data: notes } = await supabase
    .from("notes")
    .select("id, title, content, tags")
    .eq("user_id", userId)
    .limit(10);

  const context = notes?.map((n) => `- [[${n.title}]] (id: ${n.id}) tags: ${n.tags.join(", ")}`).join("\n") || "";

  const systemPrompt = `${AGENT_SYSTEM_PROMPTS[agentType] || AGENT_SYSTEM_PROMPTS.research}

## Available Knowledge Context
${context}

## User Request
${prompt}

## Response Format
Return a JSON object with:
{
  "reasoning": "step-by-step thinking",
  "actions": [{ "tool": "tool_name", "args": {} }],
  "result": "final output",
  "tools_used": ["tool1", "tool2"],
  "tokens_used": 0
}`;

  try {
    const llmResponse = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
      },
      body: JSON.stringify({
        model: "gpt-4o-mini",
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: prompt },
        ],
        response_format: { type: "json_object" },
        max_tokens: 2048,
      }),
    });

    const llmData = await llmResponse.json();
    const content = JSON.parse(llmData.choices?.[0]?.message?.content || "{}");

    const result = {
      reasoning: content.reasoning || "",
      result: content.result || "No response generated",
      tools_used: content.tools_used || [],
      tokens_used: llmData.usage?.total_tokens || 0,
    };

    // If agent created notes, log them
    if (content.actions) {
      for (const action of content.actions) {
        if (action.tool === "create_note" && action.args) {
          await supabase.from("notes").insert({
            user_id: userId,
            title: action.args.title || "Agent Generated",
            content: action.args.content || "",
            tags: action.args.tags || [],
          });
        }
        if (action.tool === "create_task" && action.args) {
          const project_id = action.args.project_id || process.env.DEFAULT_PROJECT_ID;
          if (project_id) {
            await supabase.from("tasks").insert({
              project_id,
              title: action.args.title || "Agent Generated Task",
              description: action.args.description || "",
              status: "backlog",
              priority: action.args.priority || "medium",
            });
          }
        }
      }
    }

    return NextResponse.json(result);
  } catch (error) {
    return NextResponse.json({
      result: `Error: ${String(error)}`,
      tools_used: [],
      tokens_used: 0,
      error: String(error),
    }, { status: 500 });
  }
}
