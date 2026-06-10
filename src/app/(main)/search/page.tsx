"use client";

import { useState } from "react";
import { trpc } from "@/trpc/provider";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import Link from "next/link";
import { Search as SearchIcon, FileText, Loader2 } from "lucide-react";

export default function SearchPage() {
  const [query, setQuery] = useState("");
  const [searchType, setSearchType] = useState<"fulltext" | "vector" | "hybrid">("hybrid");

  const { data: results, isLoading, refetch } = trpc.search.hybrid.useQuery(
    { query, limit: 30 },
    { enabled: false },
  );

  const { data: fulltextResults, refetch: refetchFulltext } = trpc.search.fulltext.useQuery(
    { query, limit: 30 },
    { enabled: false },
  );

  const { data: vectorResults, refetch: refetchVector } = trpc.search.vector.useQuery(
    { query, limit: 30, threshold: 0.5 },
    { enabled: false },
  );

  const handleSearch = async () => {
    if (!query.trim()) return;

    switch (searchType) {
      case "fulltext":
        await refetchFulltext();
        break;
      case "vector":
        await refetchVector();
        break;
      case "hybrid":
        await refetch();
        break;
    }
  };

  const displayResults = searchType === "fulltext" ? fulltextResults
    : searchType === "vector" ? vectorResults
    : results;

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Search</h1>
        <p className="text-neutral-500">Search across all your knowledge</p>
      </div>

      <div className="flex gap-3">
        <div className="relative flex-1">
          <SearchIcon className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400" />
          <Input
            placeholder="Search notes, concepts, projects..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleSearch()}
            className="pl-9"
          />
        </div>
        <Button onClick={handleSearch} disabled={isLoading || !query.trim()}>
          {isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <SearchIcon className="h-4 w-4 mr-1" />}
          Search
        </Button>
      </div>

      <div className="flex gap-2">
        {(["fulltext", "vector", "hybrid"] as const).map((type) => (
          <Badge
            key={type}
            variant={searchType === type ? "default" : "outline"}
            className="cursor-pointer"
            onClick={() => setSearchType(type)}
          >
            {type === "fulltext" ? "Full-Text" : type === "vector" ? "Vector" : "Hybrid"}
          </Badge>
        ))}
      </div>

      {displayResults && displayResults.length > 0 ? (
        <div className="space-y-3">
          <p className="text-sm text-neutral-500">{displayResults.length} results</p>
          {displayResults.map((result: any) => (
            <Link
              key={result.id}
              href={`/notes/${result.id}`}
              className="block rounded-xl border border-neutral-200 bg-white p-4 transition-colors hover:border-neutral-300 dark:border-neutral-800 dark:bg-neutral-950"
            >
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="font-semibold">{result.title || "Untitled"}</h3>
                  <p className="mt-1 text-sm text-neutral-500 line-clamp-2">
                    {result.content?.slice(0, 200)}
                  </p>
                  {'match_type' in result && (
                    <Badge variant="outline" className="mt-2">
                      {result.match_type}
                    </Badge>
                  )}
                </div>
                {'score' in result && (
                  <span className="text-sm text-neutral-400">
                    {Math.round((result.score || 0) * 100)}%
                  </span>
                )}
              </div>
            </Link>
          ))}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center py-16 text-center">
          <SearchIcon className="h-12 w-12 text-neutral-300 mb-4" />
          <p className="text-neutral-500">
            {query ? "No results found" : "Search to find knowledge"}
          </p>
        </div>
      )}
    </div>
  );
}
