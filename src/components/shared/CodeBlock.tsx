"use client";

import React, { useState } from "react";

const KEYWORDS = new Set([
  "interface",
  "range",
  "vlan",
  "name",
  "switchport",
  "mode",
  "access",
  "trunk",
  "native",
  "allowed",
  "channel-group",
  "spanning-tree",
  "rapid-pvst",
  "priority",
  "ip",
  "address",
  "standby",
  "preempt",
  "router",
  "ospf",
  "network",
  "area",
  "config",
  "system",
  "ha",
  "set",
  "enable",
  "end",
  "snmp-server",
  "group",
  "user",
  "auth",
  "sha",
  "priv",
  "aes",
  "show",
  "debug",
  "diagnose",
  "frontend",
  "backend",
  "bind",
  "default_backend",
  "balance",
  "server",
  "check",
  "alert",
  "tcp",
  "any",
]);

function highlightLine(line: string): React.ReactNode[] {
  const tokens: React.ReactNode[] = [];
  // Match prompts like CORE-SW(config)#, comments starting with !, quoted strings, IPs/numbers, or words
  const regex =
    /([A-Za-z0-9_-]+\([^)]+\)#|[A-Za-z0-9_-]+#|"[^"]*"|\b\d{1,3}(?:\.\d{1,3}){3}(?:\/\d{1,2})?\b|\b\d+\b|[A-Za-z0-9_-]+|[^\sA-Za-z0-9_"]+|\s+)/g;

  let match: RegExpExecArray | null;
  let idx = 0;

  // Comment line starting with ! or #
  const trimmed = line.trimStart();
  if (trimmed.startsWith("!") || trimmed.startsWith("# ")) {
    return [
      <span key="c" style={{ color: "#6B7280", fontStyle: "italic" }}>
        {line}
      </span>,
    ];
  }

  while ((match = regex.exec(line)) !== null) {
    const val = match[0];
    idx += 1;

    if (/^[A-Za-z0-9_-]+(\([^)]+\))?#/.test(val)) {
      tokens.push(
        <span key={idx} style={{ color: "#5FD39A", fontWeight: 600 }}>
          {val}
        </span>
      );
    } else if (val.startsWith('"') && val.endsWith('"')) {
      tokens.push(
        <span key={idx} style={{ color: "#FCA5A5" }}>
          {val}
        </span>
      );
    } else if (/^\d{1,3}(\.\d{1,3}){3}(\/\d{1,2})?$/.test(val) || /^\d+$/.test(val)) {
      tokens.push(
        <span key={idx} style={{ color: "#FCD34D" }}>
          {val}
        </span>
      );
    } else if (KEYWORDS.has(val.toLowerCase())) {
      tokens.push(
        <span key={idx} style={{ color: "#7DD3FC" }}>
          {val}
        </span>
      );
    } else if (/^[A-Z0-9_-]{3,}$/.test(val)) {
      tokens.push(
        <span key={idx} style={{ color: "#C4B5FD" }}>
          {val}
        </span>
      );
    } else {
      tokens.push(<span key={idx}>{val}</span>);
    }
  }

  return tokens;
}

export function CodeBlock({
  code,
  header,
  className = "my-4",
}: {
  code: string;
  header?: string;
  className?: string;
}) {
  const [copied, setCopied] = useState(false);
  const cleanCode = code.replace(/\n$/, "");
  const lines = cleanCode.split("\n");

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(cleanCode);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore
    }
  };

  return (
    <div className={`${className} bg-[#0F0F0F] text-[#E5E5E5] border border-[#2A2A2A] rounded-[14px] overflow-hidden`}>
      <div className="flex items-center justify-between px-4 py-2.5 border-b border-[#2A2A2A] font-mono-code text-[12px] text-[#A1A1A1]">
        <span>{header || "cli · config"}</span>
        <button
          type="button"
          onClick={handleCopy}
          className="cursor-pointer bg-transparent border border-[#2A2A2A] rounded-[6px] px-2.5 py-0.5 text-[11px] text-[#D4D4D4] hover:border-[#525252] transition-colors"
        >
          {copied ? "Copied" : "Copy"}
        </button>
      </div>
      <pre className="code-scroll m-0 p-[18px] font-mono-code text-[13px] leading-[1.8] overflow-x-auto bg-transparent border-0 rounded-none flex-1">
        <code className="bg-transparent p-0 text-inherit">
          {lines.map((line, i) => (
            <div key={i}>{line ? highlightLine(line) : " "}</div>
          ))}
        </code>
      </pre>
    </div>
  );
}
