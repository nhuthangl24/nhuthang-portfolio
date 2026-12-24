"use client";

import React, { useState } from "react";
import { useToast } from "@/components/shared/ToastProvider";

export function ContactFormClient() {
  const { showToast } = useToast();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [honeypot, setHoneypot] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [sent, setSent] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setSent(false);
    try {
      const res = await fetch("/api/public/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          message: message.trim(),
          honeypot,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.error || "Failed to send message.", "error");
        return;
      }
      setName("");
      setEmail("");
      setMessage("");
      setSent(true);
      showToast(data.message || "Message sent successfully.", "success");
    } catch {
      showToast("Connection error. Please try again later.", "error");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="rounded-[14px] p-6 flex-[1_1_440px]"
      style={{ background: "var(--surf)", border: "1px solid var(--line)" }}
    >
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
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
          <label htmlFor="contact-name" className="text-[14px] font-semibold">
            Name
          </label>
          <input
            id="contact-name"
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
            className="h-[44px] px-3.5 rounded-[10px] text-[15px] w-full"
            style={{
              border: "1px solid var(--line)",
              background: "var(--bg)",
              color: "var(--ink)",
            }}
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <label htmlFor="contact-email" className="text-[14px] font-semibold">
            Email
          </label>
          <input
            id="contact-email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            className="h-[44px] px-3.5 rounded-[10px] text-[15px] w-full"
            style={{
              border: "1px solid var(--line)",
              background: "var(--bg)",
              color: "var(--ink)",
            }}
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <label htmlFor="contact-msg" className="text-[14px] font-semibold">
            Message
          </label>
          <textarea
            id="contact-msg"
            rows={5}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Hi Thang…"
            required
            className="px-3.5 py-3 rounded-[10px] text-[15px] leading-[1.7] w-full"
            style={{
              border: "1px solid var(--line)",
              background: "var(--bg)",
              color: "var(--ink)",
            }}
          />
        </div>

        <div className="flex flex-wrap items-center gap-4">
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
            {submitting ? "Sending..." : "Send message"}
          </button>
          {sent && (
            <span className="text-sm font-medium" style={{ color: "var(--ok)" }}>
              Message sent!
            </span>
          )}
        </div>
      </form>
    </div>
  );
}
