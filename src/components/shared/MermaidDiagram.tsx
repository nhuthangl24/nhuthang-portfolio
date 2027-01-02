"use client";

import React, { useEffect, useId, useState } from "react";

interface MermaidApi {
  initialize: (config: Record<string, unknown>) => void;
  render: (id: string, text: string) => Promise<{ svg: string }>;
}

let mermaidPromise: Promise<MermaidApi> | null = null;

function loadMermaidFromCdn(): Promise<MermaidApi> {
  if (!mermaidPromise) {
    const cdnUrl = "https://cdn.jsdelivr.net/npm/mermaid@11/dist/mermaid.esm.min.mjs";
    const dynamicImport = new Function("u", "return import(u)") as (
      u: string
    ) => Promise<{ default: MermaidApi }>;
    mermaidPromise = dynamicImport(cdnUrl).then((mod) => mod.default);
  }
  return mermaidPromise;
}

export function MermaidDiagram({ chart }: { chart: string }) {
  const rawId = useId().replace(/[^a-zA-Z0-9]/g, "");
  const [svg, setSvg] = useState<string>("");
  const [error, setError] = useState<boolean>(false);

  useEffect(() => {
    let cancelled = false;

    async function renderChart() {
      try {
        const mermaid = await loadMermaidFromCdn();
        const isDark =
          typeof document !== "undefined" &&
          (document.documentElement.classList.contains("dark") ||
            document.documentElement.getAttribute("data-theme") === "dark");

        mermaid.initialize({
          startOnLoad: false,
          securityLevel: "strict",
          theme: isDark ? "dark" : "default",
          fontFamily:
            'var(--font-be-vietnam-pro), -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
          flowchart: {
            htmlLabels: false,
            curve: "basis",
            padding: 18,
            nodeSpacing: 44,
            rankSpacing: 52,
          },
          sequence: { mirrorActors: false, messageMargin: 28 },
        });

        const uniqueId = `mmd-${rawId}-${Math.random().toString(36).slice(2, 7)}`;
        const { svg: renderedSvg } = await mermaid.render(uniqueId, chart.trim());
        if (!cancelled) {
          setSvg(renderedSvg);
          setError(false);
        }
      } catch (err) {
        console.error("[MermaidDiagram] Render error:", err);
        if (!cancelled) {
          setError(true);
        }
      }
    }

    renderChart();

    const observer =
      typeof MutationObserver !== "undefined"
        ? new MutationObserver(() => {
            renderChart();
          })
        : null;

    if (observer && typeof document !== "undefined") {
      observer.observe(document.documentElement, {
        attributes: true,
        attributeFilter: ["class", "data-theme"],
      });
    }

    return () => {
      cancelled = true;
      observer?.disconnect();
    };
  }, [chart, rawId]);

  if (error) {
    return (
      <pre
        className="rounded-[14px] p-4 overflow-x-auto text-xs font-mono-code my-4"
        style={{ background: "var(--soft)", border: "1px solid var(--line)", color: "var(--ink)" }}
      >
        {chart}
      </pre>
    );
  }

  if (!svg) {
    return (
      <div
        className="rounded-[14px] p-6 my-5 text-center text-xs font-mono-code"
        style={{ background: "var(--surf)", border: "1px solid var(--line)", color: "var(--mut)" }}
      >
        Đang dựng sơ đồ luồng...
      </div>
    );
  }

  return (
    <>
      <style>{`
        .mermaid-fig svg {
          max-width: 100%;
          height: auto;
        }
        .mermaid-fig foreignObject {
          overflow: visible;
        }
        .mermaid-fig p,
        .mermaid-fig span,
        .mermaid-fig div {
          margin: 0 !important;
          line-height: 1.35 !important;
        }
      `}</style>
      <figure
        className="mermaid-fig my-5 rounded-[14px] p-4 sm:p-5 overflow-x-auto flex justify-center"
        style={{ background: "var(--surf)", border: "1px solid var(--line)" }}
        dangerouslySetInnerHTML={{ __html: svg }}
      />
    </>
  );
}
