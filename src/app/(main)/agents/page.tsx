"use client";

import { useState } from "react";
import { trpc } from "@/trpc/provider";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Bot, Send, Loader2, History, Sparkles } from "lucide-react";

const agents = [
  { type: "research" as const, label: "Research Agent", desc: "Deep research using search + graph + LLM", icon: "🔬" },
  { type: "architect" as const, label: "Architect Agent", desc: "System design and architecture decisions", icon: "🏗️" },
  { type: "writer" as const, label: "Writer Agent", desc: "Create and refine written content", icon: "✍️" },
  { type: "developer" as const, label: "Developer Agent", desc: "Code generation and technical tasks", icon: "💻" },
  { type: "community" as const, label: "Community Agent", desc: "People and organization mapping", icon: "🌐" },
];

export default function AgentsPage() {
  const [selectedAgent, setSelectedAgent] = useState<typeof agents[number]>(agents[0]);
  const [prompt, setPrompt] = useState("");

  const invokeAgent = trpc.agents.invoke.useMutation();
  const { data: runs } = trpc.agents.runs.useQuery({ limit: 20 });

  const handleSubmit = async () => {
    if (!prompt.trim()) return;
    await invokeAgent.mutateAsync({
      agent_type: selectedAgent.type,
      prompt,
    });
  };

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold">AI Agents</h1>
        <p className="text-neutral-500">Leverage AI to read, create, and link knowledge</p>
      </div>

      <div className="flex gap-3 flex-wrap">
        {agents.map((agent) => (
          <button
            key={agent.type}
            onClick={() => setSelectedAgent(agent)}
            className={`flex items-center gap-3 rounded-xl border p-4 transition-colors text-left ${
              selectedAgent.type === agent.type
                ? "border-neutral-900 bg-neutral-100 dark:border-white dark:bg-neutral-800"
                : "border-neutral-200 bg-white hover:border-neutral-300 dark:border-neutral-800 dark:bg-neutral-950"
            }`}
          >
            <span className="text-2xl">{agent.icon}</span>
            <div>
              <p className="font-medium text-sm">{agent.label}</p>
              <p className="text-xs text-neutral-500">{agent.desc}</p>
            </div>
          </button>
        ))}
      </div>

      <div className="flex gap-2">
        <Input
          placeholder={`Ask ${selectedAgent.label}...`}
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handleSubmit()}
          className="flex-1"
        />
        <Button onClick={handleSubmit} disabled={invokeAgent.isPending || !prompt.trim()}>
          {invokeAgent.isPending ? (
            <Loader2 className="h-4 w-4 animate-spin mr-1" />
          ) : (
            <Send className="h-4 w-4 mr-1" />
          )}
          Run
        </Button>
      </div>

      {invokeAgent.data && (
        <div className="rounded-xl border border-green-200 bg-green-50 p-4 dark:border-green-800 dark:bg-green-900/20">
          <div className="flex items-center gap-2 text-sm font-medium text-green-700 dark:text-green-300 mb-2">
            <Sparkles className="h-4 w-4" />
            Agent Response
          </div>
          <pre className="text-sm whitespace-pre-wrap text-neutral-700 dark:text-neutral-300">
            {JSON.stringify(invokeAgent.data, null, 2)}
          </pre>
        </div>
      )}

      {runs && runs.length > 0 && (
        <div className="space-y-3">
          <div className="flex items-center gap-2 text-sm font-medium text-neutral-500">
            <History className="h-4 w-4" />
            Recent Runs
          </div>
          {runs.slice(0, 5).map((run) => (
            <div key={run.id} className="rounded-lg border border-neutral-200 bg-white p-3 dark:border-neutral-800 dark:bg-neutral-950">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Badge variant="outline">{run.agent_type}</Badge>
                  <span className="text-sm font-medium truncate max-w-[300px]">
                    {JSON.stringify(run.input).slice(0, 80)}
                  </span>
                </div>
                <div className="flex items-center gap-3 text-xs text-neutral-400">
                  <span>{run.tokens_used} tokens</span>
                  <span>{run.duration_ms}ms</span>
                  <Badge variant={run.status === "completed" ? "success" : run.status === "failed" ? "danger" : "default"}>
                    {run.status}
                  </Badge>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
