"use client";

import { trpc } from "@/trpc/provider";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import Link from "next/link";
import { Plus, FileText, FolderKanban, Bot, GitBranch } from "lucide-react";

export default function DashboardPage() {
  const { data: notes, isLoading: notesLoading } = trpc.notes.list.useQuery({
    limit: 5,
  });

  const { data: projects } = trpc.projects.list.useQuery();

  const quickActions = [
    { label: "New Note", href: "/notes", icon: FileText },
    { label: "New Project", href: "/projects", icon: FolderKanban },
    { label: "Run Agent", href: "/agents", icon: Bot },
    { label: "Explore Graph", href: "/graph", icon: GitBranch },
  ];

  return (
    <div className="p-6 space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Dashboard</h1>
          <p className="text-neutral-500">Your knowledge at a glance</p>
        </div>
      </div>

      <div className="grid grid-cols-4 gap-4">
        {quickActions.map((action) => (
          <Link key={action.label} href={action.href}>
            <div className="flex flex-col items-center gap-2 rounded-xl border border-neutral-200 bg-white p-6 transition-colors hover:border-neutral-300 hover:bg-neutral-50 dark:border-neutral-800 dark:bg-neutral-950 dark:hover:border-neutral-700">
              <action.icon className="h-6 w-6 text-neutral-600 dark:text-neutral-400" />
              <span className="text-sm font-medium">{action.label}</span>
            </div>
          </Link>
        ))}
      </div>

      <div className="grid grid-cols-2 gap-6">
        <div className="space-y-4 rounded-xl border border-neutral-200 bg-white p-5 dark:border-neutral-800 dark:bg-neutral-950">
          <div className="flex items-center justify-between">
            <h2 className="font-semibold">Recent Notes</h2>
            <Link href="/notes" className="text-sm text-neutral-500 hover:text-neutral-900 dark:hover:text-white">
              View all
            </Link>
          </div>
          {notesLoading ? (
            <p className="text-sm text-neutral-400">Loading...</p>
          ) : notes?.notes.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-sm text-neutral-400">No notes yet</p>
              <Button variant="outline" size="sm" className="mt-2" asChild>
                <Link href="/notes">Create your first note</Link>
              </Button>
            </div>
          ) : (
            <div className="space-y-2">
              {notes?.notes.map((note) => (
                <Link
                  key={note.id}
                  href={`/notes/${note.id}`}
                  className="group flex items-center justify-between rounded-lg p-2 transition-colors hover:bg-neutral-50 dark:hover:bg-neutral-800"
                >
                  <span className="text-sm font-medium truncate">{note.title || "Untitled"}</span>
                  <span className="text-xs text-neutral-400">
                    {new Date(note.updated_at).toLocaleDateString()}
                  </span>
                </Link>
              ))}
            </div>
          )}
        </div>

        <div className="space-y-4 rounded-xl border border-neutral-200 bg-white p-5 dark:border-neutral-800 dark:bg-neutral-950">
          <div className="flex items-center justify-between">
            <h2 className="font-semibold">Active Projects</h2>
            <Link href="/projects" className="text-sm text-neutral-500 hover:text-neutral-900 dark:hover:text-white">
              View all
            </Link>
          </div>
          {projects?.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-sm text-neutral-400">No projects yet</p>
              <Button variant="outline" size="sm" className="mt-2" asChild>
                <Link href="/projects">Create your first project</Link>
              </Button>
            </div>
          ) : (
            <div className="space-y-2">
              {projects?.map((project) => (
                <Link
                  key={project.id}
                  href={`/projects/${project.id}`}
                  className="group flex items-center justify-between rounded-lg p-2 transition-colors hover:bg-neutral-50 dark:hover:bg-neutral-800"
                >
                  <span className="text-sm font-medium">{project.name}</span>
                  <Badge variant={project.status === "active" ? "success" : "default"}>
                    {project.status}
                  </Badge>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
