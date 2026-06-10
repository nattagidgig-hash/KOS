"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Edit3, Eye, Link2 } from "lucide-react";

interface NoteEditorProps {
  title: string;
  content: string;
  tags: string[];
  onTitleChange: (title: string) => void;
  onContentChange: (content: string) => void;
  onTagsChange: (tags: string[]) => void;
  onSave?: () => void;
  isDirty?: boolean;
  isSaving?: boolean;
  backlinks?: Array<{ id: string; title: string }>;
  outlinks?: Array<{ id: string; title: string }>;
}

function parseWikiLinks(content: string) {
  const wikiLinkRegex = /\[\[([^\]]+)\]\]/g;
  const links: Array<{ target: string; alias?: string }> = [];
  let match;
  while ((match = wikiLinkRegex.exec(content)) !== null) {
    const parts = match[1].split("|");
    links.push({
      target: parts[0],
      alias: parts[1],
    });
  }
  return links;
}

function renderContentWithWikiLinks(content: string) {
  const wikiLinkRegex = /\[\[([^\]]+)\]\]/g;
  const parts: Array<{ type: "text" | "link"; value: string; target: string }> = [];
  let lastIndex = 0;
  let match;

  while ((match = wikiLinkRegex.exec(content)) !== null) {
    if (match.index > lastIndex) {
      parts.push({ type: "text", value: content.slice(lastIndex, match.index), target: "" });
    }
    const target = match[1].split("|")[0];
    const alias = match[1].split("|")[1] || target;
    parts.push({ type: "link", value: alias, target });
    lastIndex = match.index + match[0].length;
  }

  if (lastIndex < content.length) {
    parts.push({ type: "text", value: content.slice(lastIndex), target: "" });
  }

  return parts;
}

export function NoteEditor({
  title,
  content,
  tags,
  onTitleChange,
  onContentChange,
  onTagsChange,
  isDirty,
  isSaving,
  backlinks,
  outlinks,
}: NoteEditorProps) {
  const [mode, setMode] = useState<"edit" | "preview">("edit");
  const [tagInput, setTagInput] = useState("");
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const addTag = (tag: string) => {
    const trimmed = tag.trim();
    if (trimmed && !tags.includes(trimmed)) {
      onTagsChange([...tags, trimmed]);
    }
    setTagInput("");
  };

  const removeTag = (tag: string) => {
    onTagsChange(tags.filter((t) => t !== tag));
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && tagInput) {
      e.preventDefault();
      addTag(tagInput);
    }
  };

  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-between border-b border-neutral-200 p-4 dark:border-neutral-800">
        <div className="flex items-center gap-2">
          <Button
            variant={mode === "edit" ? "default" : "ghost"}
            size="sm"
            onClick={() => setMode("edit")}
          >
            <Edit3 className="h-4 w-4 mr-1" />
            Edit
          </Button>
          <Button
            variant={mode === "preview" ? "default" : "ghost"}
            size="sm"
            onClick={() => setMode("preview")}
          >
            <Eye className="h-4 w-4 mr-1" />
            Preview
          </Button>
        </div>
        {isDirty && (
          <span className="text-xs text-amber-600">Unsaved changes</span>
        )}
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        <Input
          value={title}
          onChange={(e) => onTitleChange(e.target.value)}
          placeholder="Note title..."
          className="border-0 bg-transparent text-2xl font-bold focus-visible:ring-0 px-0"
        />

        <div className="flex flex-wrap gap-1.5">
          {tags.map((tag) => (
            <Badge key={tag} variant="secondary" className="cursor-pointer" onClick={() => removeTag(tag)}>
              {tag} &times;
            </Badge>
          ))}
          <input
            value={tagInput}
            onChange={(e) => setTagInput(e.target.value)}
            onKeyDown={handleKeyDown}
            onBlur={() => tagInput && addTag(tagInput)}
            placeholder="Add tag..."
            className="bg-transparent border-none outline-none text-sm px-1 w-20"
          />
        </div>

        {mode === "edit" ? (
          <textarea
            ref={textareaRef}
            value={content}
            onChange={(e) => onContentChange(e.target.value)}
            placeholder="Write in Markdown... Use [[Wiki Links]] to connect notes."
            className="w-full flex-1 resize-none border-0 bg-transparent focus:outline-none text-sm leading-relaxed min-h-[300px]"
          />
        ) : (
          <div className="prose">
            {content ? (
              <div>
                {renderContentWithWikiLinks(content).map((part, i) =>
                  part.type === "link" ? (
                    <a key={i} href={`/notes/${part.target}`} className="wiki-link">
                      {part.value}
                    </a>
                  ) : (
                    <span key={i}>
                      <ReactMarkdown remarkPlugins={[remarkGfm]}>{part.value}</ReactMarkdown>
                    </span>
                  ),
                )}
              </div>
            ) : (
              <p className="text-neutral-400 italic">No content</p>
            )}
          </div>
        )}
      </div>

      {(backlinks || outlinks) && (
        <div className="border-t border-neutral-200 p-4 dark:border-neutral-800">
          {outlinks && outlinks.length > 0 && (
            <div className="mb-3">
              <div className="flex items-center gap-1 text-xs font-medium text-neutral-500 mb-2">
                <Link2 className="h-3 w-3" />
                Links to
              </div>
              <div className="flex flex-wrap gap-1.5">
                {outlinks.map((note) => (
                  <a
                    key={note.id}
                    href={`/notes/${note.id}`}
                    className="rounded-md bg-blue-50 px-2 py-1 text-xs text-blue-700 hover:bg-blue-100 dark:bg-blue-900/20 dark:text-blue-300"
                  >
                    {note.title || "Untitled"}
                  </a>
                ))}
              </div>
            </div>
          )}
          {backlinks && backlinks.length > 0 && (
            <div>
              <div className="flex items-center gap-1 text-xs font-medium text-neutral-500 mb-2">
                <Link2 className="h-3 w-3" />
                Backlinks
              </div>
              <div className="flex flex-wrap gap-1.5">
                {backlinks.map((note) => (
                  <a
                    key={note.id}
                    href={`/notes/${note.id}`}
                    className="rounded-md bg-neutral-100 px-2 py-1 text-xs text-neutral-700 hover:bg-neutral-200 dark:bg-neutral-800 dark:text-neutral-300"
                  >
                    {note.title || "Untitled"}
                  </a>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
