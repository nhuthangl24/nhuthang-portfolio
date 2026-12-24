"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import type { BlogPost } from "@/types/portfolio";
import { formatShortDate } from "@/lib/utils/format";

const PAGE_SIZE = 10;

export function BlogListClient({ posts }: { posts: BlogPost[] }) {
  const [query, setQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [page, setPage] = useState(1);

  const categories = useMemo(() => {
    return Array.from(new Set(posts.map((p) => p.category).filter(Boolean)));
  }, [posts]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return posts.filter((post) => {
      const matchCat =
        selectedCategory === "all" || post.category === selectedCategory;
      const matchQuery =
        !q ||
        post.title.toLowerCase().includes(q) ||
        post.excerpt.toLowerCase().includes(q) ||
        post.tags.some((t) => t.toLowerCase().includes(q));
      return matchCat && matchQuery;
    });
  }, [posts, query, selectedCategory]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const paginated = filtered.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE
  );

  return (
    <div className="flex flex-wrap gap-10 items-start">
      {/* Main post list */}
      <div className="flex flex-col flex-[3_1_560px] min-w-0">
        {paginated.length === 0 ? (
          <div
            className="rounded-[14px] p-6 text-sm"
            style={{
              background: "var(--surf)",
              border: "1px solid var(--line)",
              color: "var(--mut)",
            }}
          >
            No matching posts found.
          </div>
        ) : (
          paginated.map((post) => (
            <Link
              key={post.id}
              href={`/blog/${post.slug}`}
              className="row-hover flex flex-wrap gap-x-4 gap-y-2.5 items-center py-5 no-underline hover:no-underline"
              style={{
                borderBottom: "1px solid var(--line)",
                color: "var(--ink)",
              }}
            >
              <span
                className="font-mono-code text-[12px] px-2.5 py-[5px] rounded-[6px] whitespace-nowrap"
                style={{ background: "var(--soft)", color: "var(--ink)" }}
              >
                {post.category}
              </span>
              <b className="flex-[1_1_300px] text-[18px]">{post.title}</b>
              <span className="font-mono-code text-[13px]" style={{ color: "var(--mut)" }}>
                {formatShortDate(post.publishedAt || post.createdAt)} · {post.readingMinutes} min read
              </span>
            </Link>
          ))
        )}

        {totalPages > 1 && (
          <div className="flex items-center gap-2 pt-6">
            <button
              type="button"
              disabled={currentPage <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="min-h-[40px] px-4 rounded-[10px] text-sm font-semibold cursor-pointer disabled:opacity-40"
              style={{
                background: "var(--surf)",
                color: "var(--ink)",
                border: "1px solid var(--line)",
              }}
            >
              ← Prev
            </button>
            <span className="text-sm px-2" style={{ color: "var(--mut)" }}>
              Page {currentPage} / {totalPages}
            </span>
            <button
              type="button"
              disabled={currentPage >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              className="min-h-[40px] px-4 rounded-[10px] text-sm font-semibold cursor-pointer disabled:opacity-40"
              style={{
                background: "var(--surf)",
                color: "var(--ink)",
                border: "1px solid var(--line)",
              }}
            >
              Next →
            </button>
          </div>
        )}
      </div>

      {/* Sidebar */}
      <div className="flex flex-col gap-4 flex-[1_1_260px]">
        <div className="flex flex-col gap-1.5">
          <label htmlFor="blog-search" className="text-[14px] font-semibold">
            Search posts
          </label>
          <input
            id="blog-search"
            type="search"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setPage(1);
            }}
            placeholder="Type keywords…"
            className="h-[44px] px-3.5 rounded-[10px] text-[15px] w-full"
            style={{
              border: "1px solid var(--line)",
              background: "var(--bg)",
              color: "var(--ink)",
            }}
          />
        </div>

        <div
          className="rounded-[14px] p-6"
          style={{ background: "var(--surf)", border: "1px solid var(--line)" }}
        >
          <div className="flex flex-col gap-3">
            <h2 className="m-0 font-display font-bold text-[18px] leading-[1.3]">Topics</h2>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => {
                  setSelectedCategory("all");
                  setPage(1);
                }}
                className="font-mono-code text-[12px] px-2.5 py-[5px] rounded-[6px] whitespace-nowrap cursor-pointer"
                style={
                  selectedCategory === "all"
                    ? { background: "var(--acc)", color: "var(--on)" }
                    : { background: "var(--soft)", color: "var(--ink)" }
                }
              >
                All
              </button>
              {categories.map((cat) => {
                const active = selectedCategory === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => {
                      setSelectedCategory(active ? "all" : cat);
                      setPage(1);
                    }}
                    className="font-mono-code text-[12px] px-2.5 py-[5px] rounded-[6px] whitespace-nowrap cursor-pointer"
                    style={
                      active
                        ? { background: "var(--acc)", color: "var(--on)" }
                        : { background: "var(--soft)", color: "var(--ink)" }
                    }
                  >
                    {cat}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
