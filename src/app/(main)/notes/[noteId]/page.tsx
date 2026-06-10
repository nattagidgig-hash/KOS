"use client";

import { useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { trpc } from "@/trpc/provider";
import { NoteEditor } from "@/components/notes/editor";
import { useEditorStore } from "@/stores/editor";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Save, Trash2 } from "lucide-react";

export default function NoteDetailPage() {
  const params = useParams<{ noteId: string }>();
  const router = useRouter();
  const utils = trpc.useUtils();

  const { data: note, isLoading } = trpc.notes.byId.useQuery(
    { noteId: params.noteId },
    { enabled: !!params.noteId },
  );

  const updateNote = trpc.notes.update.useMutation({
    onSuccess: () => {
      utils.notes.byId.invalidate({ noteId: params.noteId });
      utils.notes.list.invalidate();
      useEditorStore.getState().setDirty(false);
    },
  });

  const deleteNote = trpc.notes.delete.useMutation({
    onSuccess: () => {
      utils.notes.list.invalidate();
      router.push("/notes");
    },
  });

  const {
    title,
    content,
    tags,
    isDirty,
    setTitle,
    setContent,
    setTags,
    setNoteId,
    reset,
  } = useEditorStore();

  useEffect(() => {
    if (note) {
      setTitle(note.title);
      setContent(note.content);
      setTags(note.tags ?? []);
      setNoteId(note.id);
      useEditorStore.getState().setDirty(false);
    }
    return () => reset();
  }, [note, setTitle, setContent, setTags, setNoteId, reset]);

  const handleSave = async () => {
    await updateNote.mutateAsync({
      noteId: params.noteId,
      title,
      content,
      tags,
    });
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-full">
        <p className="text-neutral-400">Loading...</p>
      </div>
    );
  }

  if (!note) {
    return (
      <div className="flex items-center justify-center h-full">
        <p className="text-neutral-500">Note not found</p>
      </div>
    );
  }

  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-between border-b border-neutral-200 px-4 py-2 dark:border-neutral-800">
        <Button variant="ghost" size="sm" onClick={() => router.push("/notes")}>
          <ArrowLeft className="h-4 w-4 mr-1" />
          Back
        </Button>
        <div className="flex items-center gap-2">
          {isDirty && (
            <Button size="sm" onClick={handleSave} disabled={updateNote.isPending}>
              <Save className="h-4 w-4 mr-1" />
              {updateNote.isPending ? "Saving..." : "Save"}
            </Button>
          )}
          <Button
            variant="ghost"
            size="sm"
            className="text-red-600"
            onClick={() => {
              if (confirm("Archive this note?")) {
                deleteNote.mutate({ noteId: params.noteId });
              }
            }}
          >
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto">
        <NoteEditor
          title={title}
          content={content}
          tags={tags}
          onTitleChange={setTitle}
          onContentChange={setContent}
          onTagsChange={setTags}
          isDirty={isDirty}
          isSaving={updateNote.isPending}
          backlinks={(note as any).backlinks}
          outlinks={(note as any).outlinks}
        />
      </div>
    </div>
  );
}
