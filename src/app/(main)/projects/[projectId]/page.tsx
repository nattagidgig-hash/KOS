"use client";

import { useParams, useRouter } from "next/navigation";
import { useState } from "react";
import { trpc } from "@/trpc/provider";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, Plus } from "lucide-react";

const statusColumns = [
  { key: "backlog" as const, label: "Backlog" },
  { key: "todo" as const, label: "To Do" },
  { key: "in_progress" as const, label: "In Progress" },
  { key: "done" as const, label: "Done" },
];

const priorityColors: Record<string, "danger" | "warning" | "secondary" | "outline"> = {
  urgent: "danger",
  high: "warning",
  medium: "secondary",
  low: "outline",
};

export default function ProjectDetailPage() {
  const params = useParams<{ projectId: string }>();
  const router = useRouter();
  const [newTask, setNewTask] = useState("");

  const { data: project, isLoading } = trpc.projects.byId.useQuery(
    { projectId: params.projectId },
    { enabled: !!params.projectId },
  );

  const utils = trpc.useUtils();

  const createTask = trpc.tasks.create.useMutation({
    onSuccess: () => {
      utils.projects.byId.invalidate({ projectId: params.projectId });
      setNewTask("");
    },
  });

  const updateTask = trpc.tasks.update.useMutation({
    onSuccess: () => {
      utils.projects.byId.invalidate({ projectId: params.projectId });
    },
  });

  if (isLoading) {
    return <div className="flex items-center justify-center h-full p-6"><p className="text-neutral-400">Loading...</p></div>;
  }

  if (!project) {
    return <div className="flex items-center justify-center h-full p-6"><p className="text-neutral-500">Project not found</p></div>;
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="sm" onClick={() => router.push("/projects")}>
          <ArrowLeft className="h-4 w-4 mr-1" />
          Back
        </Button>
        <div>
          <h1 className="text-2xl font-bold">{project.name}</h1>
          {project.description && (
            <p className="text-neutral-500">{project.description}</p>
          )}
        </div>
        <Badge variant={project.status === "active" ? "success" : "default"}>
          {project.status}
        </Badge>
      </div>

      <div className="flex gap-2">
        <Input
          placeholder="Add a task..."
          value={newTask}
          onChange={(e) => setNewTask(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && newTask.trim()) {
              createTask.mutate({ project_id: params.projectId, title: newTask });
            }
          }}
          className="max-w-md"
        />
        <Button
          onClick={() => createTask.mutate({ project_id: params.projectId, title: newTask })}
          disabled={!newTask.trim()}
        >
          <Plus className="h-4 w-4 mr-1" />
          Add
        </Button>
      </div>

      <div className="grid grid-cols-4 gap-4">
        {statusColumns.map((col) => (
          <div key={col.key} className="rounded-xl border border-neutral-200 bg-white p-4 dark:border-neutral-800 dark:bg-neutral-950">
            <h3 className="text-sm font-semibold text-neutral-500 mb-3 uppercase tracking-wider">
              {col.label}
              <span className="ml-2 text-neutral-300">
                ({project.tasks?.filter((t: any) => t.status === col.key).length || 0})
              </span>
            </h3>
            <div className="space-y-2 min-h-[200px]">
              {(project.tasks ?? [])
                .filter((t: any) => t.status === col.key)
                .map((task: any) => (
                  <div
                    key={task.id}
                    className="rounded-lg border border-neutral-200 bg-white p-3 shadow-sm dark:border-neutral-700 dark:bg-neutral-900"
                  >
                    <p className="text-sm font-medium">{task.title}</p>
                    <div className="mt-2 flex items-center gap-2">
                      <Badge variant={priorityColors[task.priority as string] as any}>{task.priority}</Badge>
                      <button
                        className="text-xs text-neutral-400 hover:text-neutral-600"
                        onClick={() => {
                          const nextStatus = ({
                            backlog: "todo" as const,
                            todo: "in_progress" as const,
                            in_progress: "done" as const,
                            done: "done" as const,
                          } as Record<string, "todo" | "in_progress" | "done">)[task.status as string];
                          if (nextStatus !== task.status) {
                            updateTask.mutate({ taskId: task.id, status: nextStatus });
                          }
                        }}
                      >
                        Move &rarr;
                      </button>
                    </div>
                  </div>
                ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
