import { getThanksChiphungMessage } from "@/lib/thanks-languages";

const GITHUB_API_BASE = "https://api.github.com";
export const JSDELIVR_MAX_BYTES = Math.floor(19.5 * 1024 * 1024); // jsDelivr caps files at 20 MB

function getGitHubMediaConfig(): { token: string; repo: string } | null {
  const token = (process.env.GITHUB_MEDIA_TOKEN || "").trim();
  const repo = (process.env.GITHUB_MEDIA_REPO || "nhuthangl24/portfolio-media").trim();
  if (!token || !repo || !repo.includes("/")) {
    return null;
  }
  return { token, repo };
}

export function isGitHubMediaConfigured(): boolean {
  return getGitHubMediaConfig() !== null;
}

export function encodeRepoPath(repoPath: string): string {
  return repoPath
    .split("/")
    .map((segment) => encodeURIComponent(segment))
    .join("/");
}

export function sanitizeMediaFileName(fileName: string): string {
  return fileName
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-zA-Z0-9._-]/g, "_")
    .replace(/_+/g, "_");
}

export function buildGitHubMediaUrl(params: {
  repo: string;
  commitSha: string;
  repoPath: string;
  sizeBytes: number;
  mimeType: string;
}): string {
  const encodedPath = encodeRepoPath(params.repoPath);
  if (params.sizeBytes <= JSDELIVR_MAX_BYTES) {
    return `https://cdn.jsdelivr.net/gh/${params.repo}@${params.commitSha}/${encodedPath}`;
  }
  const qs = new URLSearchParams({
    sha: params.commitSha,
    path: params.repoPath,
    type: params.mimeType,
  });
  return `/api/public/media/stream?${qs.toString()}`;
}

async function getNextRepoThanksMessage(cfg: {
  token: string;
  repo: string;
}): Promise<string> {
  try {
    const res = await fetch(
      `${GITHUB_API_BASE}/repos/${cfg.repo}/commits?per_page=1`,
      {
        headers: {
          Authorization: `Bearer ${cfg.token}`,
          Accept: "application/vnd.github+json",
          "X-GitHub-Api-Version": "2022-11-28",
        },
      }
    );
    if (!res.ok) return getThanksChiphungMessage(0);

    const link = res.headers.get("link") || "";
    const lastMatch = link.match(/[?&]page=(\d+)>;\s*rel="last"/);
    if (lastMatch) {
      const totalCommits = Number.parseInt(lastMatch[1], 10);
      return getThanksChiphungMessage(Math.max(0, totalCommits));
    }
    const items = (await res.json()) as unknown[];
    const count = Array.isArray(items) ? items.length : 1;
    return getThanksChiphungMessage(Math.max(0, count));
  } catch {
    return getThanksChiphungMessage(0);
  }
}

export async function prepareGitHubDirectUpload(params: {
  folder: string;
  fileName: string;
}): Promise<{
  token: string;
  repo: string;
  repoPath: string;
  uploadUrl: string;
  commitMessage: string;
} | null> {
  const cfg = getGitHubMediaConfig();
  if (!cfg) return null;

  const safeName = sanitizeMediaFileName(params.fileName);
  const suffix = Math.random().toString(36).slice(2, 8);
  const repoPath = `${params.folder}/${Date.now()}-${suffix}-${safeName}`;
  const encodedPath = encodeRepoPath(repoPath);
  const commitMessage = await getNextRepoThanksMessage(cfg);

  return {
    token: cfg.token,
    repo: cfg.repo,
    repoPath,
    uploadUrl: `${GITHUB_API_BASE}/repos/${cfg.repo}/contents/${encodedPath}`,
    commitMessage,
  };
}

export async function uploadToGitHubMedia(params: {
  buffer: Buffer;
  folder: string;
  fileName: string;
  mimeType?: string;
}): Promise<{ url: string; storagePath: string }> {
  const cfg = getGitHubMediaConfig();
  if (!cfg) {
    throw new Error("GitHub Media storage is not configured.");
  }

  const safeName = sanitizeMediaFileName(params.fileName);
  const suffix = Math.random().toString(36).slice(2, 8);
  const repoPath = `${params.folder}/${Date.now()}-${suffix}-${safeName}`;
  const encodedPath = encodeRepoPath(repoPath);
  const commitMessage = await getNextRepoThanksMessage(cfg);

  const res = await fetch(`${GITHUB_API_BASE}/repos/${cfg.repo}/contents/${encodedPath}`, {
    method: "PUT",
    headers: {
      Authorization: `Bearer ${cfg.token}`,
      Accept: "application/vnd.github+json",
      "Content-Type": "application/json",
      "X-GitHub-Api-Version": "2022-11-28",
    },
    body: JSON.stringify({
      message: commitMessage,
      content: params.buffer.toString("base64"),
    }),
  });

  if (!res.ok) {
    const errText = await res.text().catch(() => "");
    throw new Error(`GitHub upload failed (${res.status}): ${errText.slice(0, 200)}`);
  }

  const data = (await res.json()) as {
    content?: { sha?: string; path?: string };
    commit?: { sha?: string };
  };

  const blobSha = data.content?.sha || "";
  const commitSha = data.commit?.sha || "main";
  const url = buildGitHubMediaUrl({
    repo: cfg.repo,
    commitSha,
    repoPath,
    sizeBytes: params.buffer.length,
    mimeType: params.mimeType || "application/octet-stream",
  });
  const storagePath = blobSha ? `gh:${blobSha}:${repoPath}` : `gh::${repoPath}`;

  return { url, storagePath };
}

export async function deleteFromGitHubMedia(storagePath: string): Promise<void> {
  if (!storagePath.startsWith("gh:")) return;
  const cfg = getGitHubMediaConfig();
  if (!cfg) return;

  const rest = storagePath.slice(3);
  const sepIdx = rest.indexOf(":");
  let blobSha = sepIdx >= 0 ? rest.slice(0, sepIdx) : "";
  const repoPath = sepIdx >= 0 ? rest.slice(sepIdx + 1) : rest;
  if (!repoPath) return;

  const encodedPath = encodeRepoPath(repoPath);
  const headers = {
    Authorization: `Bearer ${cfg.token}`,
    Accept: "application/vnd.github+json",
    "Content-Type": "application/json",
    "X-GitHub-Api-Version": "2022-11-28",
  };

  if (!blobSha) {
    const metaRes = await fetch(`${GITHUB_API_BASE}/repos/${cfg.repo}/contents/${encodedPath}`, {
      headers,
    });
    if (metaRes.ok) {
      const meta = (await metaRes.json()) as { sha?: string };
      blobSha = meta.sha || "";
    }
  }

  if (!blobSha) return;

  const commitMessage = await getNextRepoThanksMessage(cfg);
  await fetch(`${GITHUB_API_BASE}/repos/${cfg.repo}/contents/${encodedPath}`, {
    method: "DELETE",
    headers,
    body: JSON.stringify({
      message: commitMessage,
      sha: blobSha,
    }),
  }).catch(() => null);

  await fetch(`https://purge.jsdelivr.net/gh/${cfg.repo}@main/${encodedPath}`).catch(() => null);
}
