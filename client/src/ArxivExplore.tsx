import { useCallback, useEffect, useMemo, useState, type FormEvent } from "react";
import {
  AlertCircle,
  BookOpen,
  Check,
  CheckSquare,
  Compass,
  ExternalLink,
  FileText,
  Loader2,
  Plus,
  Search,
  Square,
} from "lucide-react";
import {
  apiArxivImport,
  apiArxivSearch,
  type ArxivPaper,
} from "./api/api";
import { EmptyState, Select, dateLabel, fieldClass, truncate } from "./components";
import type { Paper } from "./data";

const PRESET_QUERIES = [
  { label: "LLM Frontier", query: "" },
  { label: "Reasoning & CoT", query: '(cat:cs.CL OR cat:cs.AI) AND (abs:reasoning OR abs:"chain-of-thought")' },
  { label: "Alignment & DPO", query: '(cat:cs.CL OR cat:cs.LG) AND (abs:alignment OR abs:"direct preference")' },
  { label: "AI Agents", query: '(cat:cs.CL OR cat:cs.AI) AND (abs:agent OR abs:tool)' },
  { label: "RAG & Retrieval", query: '(cat:cs.CL OR cat:cs.IR) AND abs:"retrieval-augmented"' },
];

type ArxivExploreProps = {
  existingPapers: Paper[];
  onImportPapers: (papers: Paper[], skipped: number) => void;
  onNotify: (message: string) => void;
  onOpenLibrary: () => void;
};

export default function ArxivExplore({
  existingPapers,
  onImportPapers,
  onNotify,
  onOpenLibrary,
}: ArxivExploreProps) {
  const [query, setQuery] = useState("");
  const [sortBy, setSortBy] = useState<"submittedDate" | "relevance">("submittedDate");
  const [maxResults, setMaxResults] = useState(12);
  const [results, setResults] = useState<ArxivPaper[]>([]);
  const [activeQuery, setActiveQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [importingIds, setImportingIds] = useState<Set<string>>(new Set());
  const [bulkImporting, setBulkImporting] = useState(false);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [error, setError] = useState("");
  const [expandedIds, setExpandedIds] = useState<Set<string>>(new Set());

  const existingIds = useMemo(() => {
    const ids = new Set<string>();
    for (const paper of existingPapers) {
      ids.add(paper.id);
      if (paper.url) ids.add(paper.url);
    }
    return ids;
  }, [existingPapers]);

  const isInLibrary = useCallback(
    (paper: ArxivPaper) => existingIds.has(paper.id) || existingIds.has(paper.url),
    [existingIds],
  );

  const runSearch = useCallback(
    async (nextQuery: string, nextSort: "submittedDate" | "relevance", nextMax: number) => {
      setLoading(true);
      setError("");
      setSelectedIds(new Set());
      try {
        const res = await apiArxivSearch({
          q: nextQuery,
          sortBy: nextSort,
          maxResults: nextMax,
        });
        setResults(res.papers);
        setActiveQuery(res.query);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Unable to search arXiv right now.");
      } finally {
        setLoading(false);
      }
    },
    [],
  );

  useEffect(() => {
    void runSearch("", "submittedDate", 12);
  }, [runSearch]);

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    void runSearch(query, sortBy, maxResults);
  };

  const selectableResults = useMemo(
    () => results.filter((paper) => !isInLibrary(paper)),
    [results, isInLibrary],
  );

  const toggleSelect = (id: string) => {
    setSelectedIds((current) => {
      const next = new Set(current);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const toggleSelectAll = () => {
    if (selectedIds.size === selectableResults.length && selectableResults.length > 0) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(selectableResults.map((paper) => paper.id)));
    }
  };

  const toggleExpand = (id: string) => {
    setExpandedIds((current) => {
      const next = new Set(current);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const handleImportSingle = async (paper: ArxivPaper) => {
    setImportingIds((current) => new Set(current).add(paper.id));
    try {
      const res = await apiArxivImport([paper]);
      onImportPapers(res.papers, res.skipped);
      setSelectedIds((current) => {
        const next = new Set(current);
        next.delete(paper.id);
        return next;
      });
    } catch (err) {
      onNotify(err instanceof Error ? err.message : "Failed to import paper.");
    } finally {
      setImportingIds((current) => {
        const next = new Set(current);
        next.delete(paper.id);
        return next;
      });
    }
  };

  const handleImportSelected = async () => {
    const selectedPapers = results.filter(
      (paper) => selectedIds.has(paper.id) && !isInLibrary(paper),
    );
    if (!selectedPapers.length) return;

    setBulkImporting(true);
    try {
      const res = await apiArxivImport(selectedPapers);
      onImportPapers(res.papers, res.skipped);
      setSelectedIds(new Set());
    } catch (err) {
      onNotify(err instanceof Error ? err.message : "Failed to import selected papers.");
    } finally {
      setBulkImporting(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="surface overflow-hidden">
        <form
          onSubmit={handleSubmit}
          className="flex flex-col gap-3 border-b border-[#E5E5E5] p-4 sm:flex-row sm:items-center"
        >
          <div className="relative min-w-0 flex-1">
            <Search
              size={16}
              aria-hidden="true"
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#6B6B6B]"
            />
            <input
              aria-label="Search arXiv papers"
              className={`${fieldClass} pl-9`}
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder='Search arXiv (e.g. "DeepSeek-R1" or cat:cs.CL AND abs:reasoning)'
            />
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Select
              label="Sort arXiv results"
              value={sortBy}
              onChange={(value) => {
                const nextSort = value as "submittedDate" | "relevance";
                setSortBy(nextSort);
                void runSearch(query, nextSort, maxResults);
              }}
            >
              <option value="submittedDate">Newest</option>
              <option value="relevance">Relevance</option>
            </Select>
            <Select
              label="Maximum results"
              value={String(maxResults)}
              onChange={(value) => {
                const nextMax = Number(value);
                setMaxResults(nextMax);
                void runSearch(query, sortBy, nextMax);
              }}
            >
              <option value="12">12 results</option>
              <option value="20">20 results</option>
              <option value="30">30 results</option>
            </Select>
            <button type="submit" className="button-primary" disabled={loading}>
              {loading ? <Loader2 size={14} className="animate-spin" /> : <Search size={14} />}
              Search
            </button>
          </div>
        </form>

        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E5E5E5] bg-[#F9F9F9] px-4 py-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#6B6B6B]">
              Topics:
            </span>
            {PRESET_QUERIES.map((preset) => {
              const active = query === preset.query && (preset.query !== "" || activeQuery !== "");
              return (
                <button
                  key={preset.label}
                  type="button"
                  onClick={() => {
                    setQuery(preset.query);
                    void runSearch(preset.query, sortBy, maxResults);
                  }}
                  className={`border px-2.5 py-1 text-[11px] font-medium transition ${
                    active
                      ? "border-[#0A0A0A] bg-[#0A0A0A] text-[#FFFFFF]"
                      : "border-[#D9D9D9] bg-[#FFFFFF] text-[#1A1A1A] hover:border-[#0A0A0A]"
                  }`}
                >
                  {preset.label}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-2">
            {selectableResults.length > 0 && (
              <button
                type="button"
                className="button-secondary"
                onClick={toggleSelectAll}
              >
                {selectedIds.size === selectableResults.length ? (
                  <CheckSquare size={14} />
                ) : (
                  <Square size={14} />
                )}
                {selectedIds.size === selectableResults.length ? "Clear selection" : "Select all"}
              </button>
            )}
            {selectedIds.size > 0 && (
              <button
                type="button"
                className="button-primary"
                onClick={handleImportSelected}
                disabled={bulkImporting}
              >
                {bulkImporting ? (
                  <Loader2 size={14} className="animate-spin" />
                ) : (
                  <Plus size={14} />
                )}
                Import selected ({selectedIds.size})
              </button>
            )}
          </div>
        </div>

        {error && (
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#FECDCA] bg-[#FEF3F2] px-5 py-3.5 text-[13px] text-[#B42318]">
            <div className="flex items-center gap-2.5">
              <AlertCircle size={17} className="shrink-0" />
              <span>{error}</span>
            </div>
            <button
              type="button"
              className="button-secondary"
              onClick={() => void runSearch(query, sortBy, maxResults)}
            >
              Retry
            </button>
          </div>
        )}

        {loading && !results.length ? (
          <div className="flex min-h-72 flex-col items-center justify-center gap-3 px-6 py-12 text-center">
            <Loader2 size={24} className="animate-spin text-[#0A0A0A]" />
            <p className="text-[13px] font-medium text-[#6B6B6B]">
              Querying arXiv Atom feed…
            </p>
          </div>
        ) : results.length ? (
          <>
            <div className="flex items-center justify-between border-b border-[#E5E5E5] px-5 py-2.5 text-[11px] text-[#6B6B6B] sm:px-6">
              <span className="truncate font-mono text-[10px]">
                Query: {activeQuery}
              </span>
              <span className="shrink-0 font-medium">
                {results.length} {results.length === 1 ? "paper" : "papers"}
              </span>
            </div>
            <div className="divide-y divide-[#E5E5E5]">
              {results.map((paper) => {
                const inLibrary = isInLibrary(paper);
                const selected = selectedIds.has(paper.id);
                const importing = importingIds.has(paper.id);
                const expanded = expandedIds.has(paper.id);

                return (
                  <article
                    key={paper.id}
                    className={`px-4 py-5 transition sm:px-6 ${
                      selected ? "bg-[#F9F9F9]" : "hover:bg-[#FFFFFF]"
                    }`}
                  >
                    <div className="flex items-start gap-3.5 sm:gap-4">
                      <button
                        type="button"
                        disabled={inLibrary}
                        onClick={() => toggleSelect(paper.id)}
                        aria-label={
                          inLibrary
                            ? `${paper.title} is already in library`
                            : `Select ${paper.title}`
                        }
                        className={`mt-1 flex h-5 w-5 shrink-0 items-center justify-center border transition ${
                          inLibrary
                            ? "cursor-default border-[#D9D9D9] bg-[#F4F4F4] text-[#6B6B6B]"
                            : selected
                              ? "border-[#0A0A0A] bg-[#0A0A0A] text-[#FFFFFF]"
                              : "border-[#BDBDBD] bg-[#FFFFFF] text-transparent hover:border-[#0A0A0A]"
                        }`}
                      >
                        <Check size={12} strokeWidth={3} />
                      </button>

                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <h2 className="text-[15px] font-semibold text-[#1A1A1A]">
                            {paper.title}
                          </h2>
                          <span className="tag">{paper.primaryCategory || "arXiv"}</span>
                          {inLibrary && (
                            <span className="inline-flex items-center gap-1 border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.06em] text-emerald-700">
                              <Check size={11} strokeWidth={2.5} />
                              In library
                            </span>
                          )}
                        </div>

                        <p className="mt-1.5 text-[12px] text-[#6B6B6B]">
                          {paper.authors} · {paper.year}
                          {paper.published ? ` · Published ${dateLabel(paper.published)}` : ""}
                        </p>

                        <p className="mt-3 max-w-4xl text-[13px] leading-5 text-[#6B6B6B]">
                          {expanded ? paper.abstract : truncate(paper.abstract, 230)}
                        </p>

                        {paper.abstract.length > 230 && (
                          <button
                            type="button"
                            onClick={() => toggleExpand(paper.id)}
                            className="mt-1.5 text-[11px] font-semibold text-[#0A0A0A] underline-offset-2 hover:underline"
                          >
                            {expanded ? "Show less" : "Read full abstract"}
                          </button>
                        )}

                        <div className="mt-3 flex flex-wrap items-center gap-3 text-[11px] text-[#6B6B6B]">
                          <span className="font-mono text-[10px]">arXiv:{paper.arxivId}</span>
                          {paper.comment && (
                            <span className="truncate max-w-md">{paper.comment}</span>
                          )}
                          <a
                            href={paper.url}
                            target="_blank"
                            rel="noreferrer"
                            className="text-link"
                          >
                            Abstract <ExternalLink size={12} />
                          </a>
                          {paper.pdfUrl && (
                            <a
                              href={paper.pdfUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="text-link"
                            >
                              PDF <FileText size={12} />
                            </a>
                          )}
                        </div>
                      </div>

                      <div className="shrink-0">
                        {inLibrary ? (
                          <button
                            type="button"
                            className="button-secondary"
                            onClick={onOpenLibrary}
                          >
                            <BookOpen size={14} />
                            View in library
                          </button>
                        ) : (
                          <button
                            type="button"
                            className="button-primary"
                            disabled={importing || bulkImporting}
                            onClick={() => void handleImportSingle(paper)}
                          >
                            {importing ? (
                              <Loader2 size={14} className="animate-spin" />
                            ) : (
                              <Plus size={14} />
                            )}
                            Add to library
                          </button>
                        )}
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          </>
        ) : (
          <EmptyState
            icon={<Compass size={23} />}
            title="No arXiv papers found"
            description="Try broader keywords, switch to Relevance sorting, or choose one of the topic presets above."
          />
        )}
      </div>
    </div>
  );
}
