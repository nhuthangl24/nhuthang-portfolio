"use client";

import React, { useEffect, useState } from "react";
import type { BlogComment } from "@/types/portfolio";
import { useToast } from "@/components/shared/ToastProvider";

export function BlogCommentSection({
  postId,
  postTitle,
  postSlug,
  initialComments,
}: {
  postId: string;
  postTitle: string;
  postSlug: string;
  initialComments: BlogComment[];
}) {
  const { showToast } = useToast();
  const [comments, setComments] = useState<BlogComment[]>(initialComments);
  const [authorName, setAuthorName] = useState("");
  const [content, setContent] = useState("");
  const [honeypot, setHoneypot] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetch("/api/public/track", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ type: "post_view", postId }),
    }).catch(() => null);
  }, [postId]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!authorName.trim() || !content.trim()) {
      showToast("Please enter your name and comment.", "error");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/public/comments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          postId,
          postTitle,
          postSlug,
          authorName: authorName.trim(),
          content: content.trim(),
          honeypot,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.error || "Could not post comment.", "error");
        return;
      }

      if (data.status === "approved") {
        setComments((prev) => [
          {
            id: data.id,
            postId,
            postTitle,
            postSlug,
            authorName: authorName.trim(),
            content: content.trim(),
            status: "approved",
            createdAt: new Date().toISOString(),
          },
          ...prev,
        ]);
      }

      setAuthorName("");
      setContent("");
      showToast(data.message || "Comment submitted.", "success");
    } catch {
      showToast("Connection error while submitting comment.", "error");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="flex flex-col gap-4 pt-2">
      <h2 className="m-0 font-display font-bold text-[22px] leading-[1.3]">Comments</h2>

      {comments.length === 0 ? (
        <p className="m-0 text-sm" style={{ color: "var(--mut)" }}>
          No comments yet. Be the first to share your thoughts.
        </p>
      ) : (
        comments.map((c) => (
          <div
            key={c.id}
            className="rounded-[14px] px-5 py-4"
            style={{ background: "var(--surf)", border: "1px solid var(--line)" }}
          >
            <div className="flex flex-col gap-1">
              <b className="text-[14px]">{c.authorName}</b>
              <span style={{ color: "var(--mut)", fontSize: 15, lineHeight: 1.7 }}>
                {c.content}
              </span>
            </div>
          </div>
        ))
      )}

      <form onSubmit={handleSubmit} className="flex flex-col gap-3 pt-2">
        <input
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={honeypot}
          onChange={(e) => setHoneypot(e.target.value)}
          className="hidden"
          aria-hidden="true"
        />
        <div className="flex flex-col gap-1.5">
          <label htmlFor="comment-author" className="text-[14px] font-semibold">
            Your name
          </label>
          <input
            id="comment-author"
            type="text"
            value={authorName}
            onChange={(e) => setAuthorName(e.target.value)}
            placeholder="e.g. Alex"
            required
            className="h-[44px] px-3.5 rounded-[10px] text-[15px] w-full max-w-xs"
            style={{
              border: "1px solid var(--line)",
              background: "var(--bg)",
              color: "var(--ink)",
            }}
          />
        </div>
        <div className="flex flex-col gap-1.5">
          <label htmlFor="comment-body" className="text-[14px] font-semibold">
            Comment
          </label>
          <textarea
            id="comment-body"
            rows={3}
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="Share your thoughts..."
            required
            className="px-3.5 py-3 rounded-[10px] text-[15px] leading-[1.7] w-full"
            style={{
              border: "1px solid var(--line)",
              background: "var(--bg)",
              color: "var(--ink)",
            }}
          />
        </div>
        <div>
          <button
            type="submit"
            disabled={submitting}
            className="inline-flex items-center justify-center gap-2 min-h-[44px] px-5 rounded-[10px] text-[14px] font-semibold cursor-pointer disabled:opacity-60"
            style={{
              background: "var(--acc)",
              color: "var(--on)",
              border: "1px solid var(--acc)",
            }}
          >
            {submitting ? "Sending..." : "Post comment"}
          </button>
        </div>
      </form>
    </section>
  );
}
