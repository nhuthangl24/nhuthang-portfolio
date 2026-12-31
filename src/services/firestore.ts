import { getAdminDb, isFirebaseAdminConfigured } from "@/lib/firebase/admin";
import type {
  AnalyticsSummary,
  BlogComment,
  BlogPost,
  CertificationItem,
  ContactMessage,
  EducationItem,
  ExperienceItem,
  MediaItem,
  MusicTrack,
  ProfileData,
  ProjectLab,
  SiteSettings,
  SkillGroup,
  ThoughtMood,
  ThoughtNote,
} from "@/types/portfolio";

export const DEFAULT_PROFILE: ProfileData = {
  id: "main",
  displayName: "Lưu Như Thắng",
  eyebrow: "",
  headline: "I'm Nhu Thang, I build & secure Networks.",
  intro:
    "I design network infrastructures, build security labs, and share practical notes from operating real-world systems.",
  roleTitle: "Network & Information Security Engineer",
  objective:
    "Aim to continuously improve my skills and prepare for certification exams while contributing to the company’s growth. Eager to learn new technologies and apply them to deliver value in real-world projects.",
  email: "luunhuthang2402@gmail.com",
  phone: "0387591248",
  city: "Da Nang, Vietnam",
  github: "https://github.com/nhuthangl24",
  linkedin: "https://linkedin.com/in/nhuthangluu",
  avatarUrl: "/images/avatar-cat.jpg",
  cvFileUrl: "/cv/NhuThang_CV.pdf",
  cvFileName: "NhuThang_CV.pdf",
  specialties: [
    { title: "Routing & Switching", description: "VLAN, Inter-VLAN Routing, OSPF, HSRP, EtherChannel, RSTP." },
    { title: "Security & NGFW", description: "FortiGate NGFW, pfSense, IPsec VPN, NAT, HA, ACL, MFA." },
    { title: "SOC & Monitoring", description: "Wazuh SIEM, OpenSearch, Snort IDS/IPS, ELK Stack, Checkmk." },
    { title: "Systems & Automation", description: "Linux, Windows Server (AD DS, DNS, DHCP), Ansible, HAProxy." },
  ],
  updatedAt: "",
};

export const DEFAULT_SETTINGS: SiteSettings = {
  siteTitle: "nhuthang. — Network & Security Engineer Portfolio",
  siteDescription: "Luu Nhu Thang — Network & Information Security Engineer. Portfolio, Labs, Blog & Notes.",
  defaultOgImage: "",
  footerTagline: "Network & Information Security Engineer. Documenting infrastructure labs, field notes, and security engineering.",
  displayName: "Lưu Như Thắng",
  roleTitle: "Network & Information Security Engineer",
  email: "luunhuthang2402@gmail.com",
  githubUrl: "https://github.com/nhuthangl24",
  linkedinUrl: "https://linkedin.com/in/nhuthangluu",
  allowThemeToggle: true,
  defaultThoughtPrivate: true,
  moderateComments: true,
  allowCvDownload: true,
  showGallery: true,
  showMusic: true,
  updatedAt: "",
};

export function isBackendConfigured(): boolean {
  return isFirebaseAdminConfigured();
}

export async function getProfile(): Promise<ProfileData> {
  const db = getAdminDb();
  if (!db) return DEFAULT_PROFILE;
  try {
    const snap = await db.collection("portfolio").doc("main").get();
    if (!snap.exists) return DEFAULT_PROFILE;
    return { ...DEFAULT_PROFILE, ...snap.data(), id: snap.id } as ProfileData;
  } catch {
    return DEFAULT_PROFILE;
  }
}

export async function getSiteSettings(): Promise<SiteSettings> {
  const db = getAdminDb();
  if (!db) return DEFAULT_SETTINGS;
  try {
    const snap = await db.collection("siteSettings").doc("main").get();
    if (!snap.exists) return DEFAULT_SETTINGS;
    return { ...DEFAULT_SETTINGS, ...snap.data() } as SiteSettings;
  } catch {
    return DEFAULT_SETTINGS;
  }
}

const DEFAULT_CV_FALLBACK = {
  profile: DEFAULT_PROFILE,
  experiences: [
    {
      id: "exp-zkp",
      role: "Frontend Developer Intern",
      company: "ZKP Core Program – Da Nang, Vietnam",
      period: "Jul 2025 – Aug 2025",
      bullets: [
        "Developed frontend interfaces for ZK-based applications, enabling users to interact with privacy-preserving systems.",
        "Integrated smart contracts and ZK proof verification flows into the UI, supporting both on-chain and off-chain interactions.",
        "Collaborated with backend and ZK engineers to connect Circom/SnarkJS circuits with user-facing components.",
        "Built a demo dApp showcasing privacy-preserving logic, combining frontend, smart contracts, and Zero-Knowledge circuits.",
      ],
      visible: true,
      order: 1,
    },
  ],
  education: [
    {
      id: "edu-vku",
      major: "Network and Information Security Engineer",
      school: "Vietnam-Korea University of Information and Communication Technology (VKU)",
      period: "Oct 2022 – Jan 2027",
      bullets: [],
      visible: true,
      order: 1,
    },
  ],
  skills: [
    {
      id: "sk-net",
      category: "Networking & Infrastructure",
      items: ["TCP/IP", "Routing & Switching", "VLAN", "OSPF", "HSRP", "RSTP"],
      order: 1,
    },
    {
      id: "sk-sec",
      category: "Security & Firewall",
      items: ["Firewall", "FortiGate NGFW", "pfSense", "IPsec VPN", "ACL", "Wazuh", "Snort"],
      order: 2,
    },
    {
      id: "sk-sys",
      category: "Systems & Tooling",
      items: ["Linux", "Windows Server", "AD DS / DNS / DHCP", "Checkmk", "ELK Stack", "Ansible", "EVE-NG", "PNETLab"],
      order: 3,
    },
  ],
  certifications: [
    {
      id: "cert-hsk3",
      name: "HSK 3",
      issuer: "Chinese Proficiency Test · CTI",
      year: "",
      order: 1,
    },
  ],
};

export async function getCvData(includeHidden = false): Promise<{
  profile: ProfileData;
  experiences: ExperienceItem[];
  education: EducationItem[];
  skills: SkillGroup[];
  certifications: CertificationItem[];
}> {
  const db = getAdminDb();
  if (!db) {
    return DEFAULT_CV_FALLBACK;
  }
  try {
    const [profile, expSnap, eduSnap, skillSnap, certSnap] = await Promise.all([
      getProfile(),
      db.collection("experiences").orderBy("order", "asc").get(),
      db.collection("education").orderBy("order", "asc").get(),
      db.collection("skills").orderBy("order", "asc").get(),
      db.collection("certifications").orderBy("order", "asc").get(),
    ]);

    const experiences = expSnap.docs
      .map((d) => ({ id: d.id, ...d.data() }) as ExperienceItem)
      .filter((e) => includeHidden || e.visible !== false);

    const education = eduSnap.docs
      .map((d) => ({ id: d.id, ...d.data() }) as EducationItem)
      .filter((e) => includeHidden || e.visible !== false);

    const skills = skillSnap.docs.map((d) => ({ id: d.id, ...d.data() }) as SkillGroup);
    const certifications = certSnap.docs.map((d) => ({ id: d.id, ...d.data() }) as CertificationItem);

    return { profile, experiences, education, skills, certifications };
  } catch {
    return {
      profile: DEFAULT_PROFILE,
      experiences: [],
      education: [],
      skills: [],
      certifications: [
    {
      id: "cert-hsk3",
      name: "HSK 3",
      issuer: "Chinese Proficiency Test · CTI",
      year: "",
      order: 1,
    },
  ],
    };
  }
}

export async function getPublishedProjects(limitCount?: number): Promise<ProjectLab[]> {
  const db = getAdminDb();
  if (!db) return [];
  try {
    const snap = await db
      .collection("projects")
      .where("status", "==", "published")
      .get();
    const items = snap.docs
      .map((d) => ({ id: d.id, ...d.data() }) as ProjectLab)
      .sort((a, b) => {
        if (a.featured !== b.featured) return a.featured ? -1 : 1;
        return (b.createdAt || "").localeCompare(a.createdAt || "");
      });
    return limitCount ? items.slice(0, limitCount) : items;
  } catch (err) {
    console.error("getPublishedProjects error:", err);
    return [];
  }
}

export async function getAdminProjects(): Promise<ProjectLab[]> {
  const db = getAdminDb();
  if (!db) return [];
  try {
    const snap = await db.collection("projects").orderBy("createdAt", "desc").get();
    return snap.docs.map((d) => ({ id: d.id, ...d.data() }) as ProjectLab);
  } catch {
    return [];
  }
}

export async function getPublishedProjectBySlug(slug: string): Promise<ProjectLab | null> {
  const db = getAdminDb();
  if (!db) return null;
  try {
    const snap = await db
      .collection("projects")
      .where("slug", "==", slug)
      .where("status", "==", "published")
      .limit(1)
      .get();
    if (snap.empty) return null;
    const d = snap.docs[0];
    return { id: d.id, ...d.data() } as ProjectLab;
  } catch {
    return null;
  }
}

export async function getPublishedBlogPosts(limitCount?: number): Promise<BlogPost[]> {
  const db = getAdminDb();
  if (!db) return [];
  try {
    const snap = await db
      .collection("blogPosts")
      .where("status", "==", "published")
      .get();
    const items = snap.docs
      .map((d) => ({ id: d.id, ...d.data() }) as BlogPost)
      .sort((a, b) =>
        (b.publishedAt || b.createdAt || "").localeCompare(a.publishedAt || a.createdAt || "")
      );
    return limitCount ? items.slice(0, limitCount) : items;
  } catch (err) {
    console.error("getPublishedBlogPosts error:", err);
    return [];
  }
}

export async function getAdminBlogPosts(): Promise<BlogPost[]> {
  const db = getAdminDb();
  if (!db) return [];
  try {
    const snap = await db.collection("blogPosts").orderBy("updatedAt", "desc").get();
    return snap.docs.map((d) => ({ id: d.id, ...d.data() }) as BlogPost);
  } catch {
    return [];
  }
}

export async function getBlogPostById(id: string): Promise<BlogPost | null> {
  const db = getAdminDb();
  if (!db) return null;
  try {
    const doc = await db.collection("blogPosts").doc(id).get();
    if (!doc.exists) return null;
    return { id: doc.id, ...doc.data() } as BlogPost;
  } catch {
    return null;
  }
}

export async function getPublishedBlogPostBySlug(slug: string): Promise<BlogPost | null> {
  const db = getAdminDb();
  if (!db) return null;
  try {
    const snap = await db
      .collection("blogPosts")
      .where("slug", "==", slug)
      .where("status", "==", "published")
      .limit(1)
      .get();
    if (snap.empty) return null;
    const d = snap.docs[0];
    return { id: d.id, ...d.data() } as BlogPost;
  } catch {
    return null;
  }
}

export async function getApprovedCommentsByPostId(postId: string): Promise<BlogComment[]> {
  const db = getAdminDb();
  if (!db) return [];
  try {
    const snap = await db
      .collection("comments")
      .where("postId", "==", postId)
      .get();
    return snap.docs
      .map((d) => ({ id: d.id, ...d.data() }) as BlogComment)
      .filter((c) => c.status === "approved")
      .sort((a, b) => (b.createdAt || "").localeCompare(a.createdAt || ""));
  } catch (err) {
    console.error("getApprovedCommentsByPostId error:", err);
    return [];
  }
}

export async function getAdminComments(): Promise<BlogComment[]> {
  const db = getAdminDb();
  if (!db) return [];
  try {
    const snap = await db.collection("comments").orderBy("createdAt", "desc").get();
    return snap.docs.map((d) => ({ id: d.id, ...d.data() }) as BlogComment);
  } catch {
    return [];
  }
}

export async function getPublishedThoughts(mood?: ThoughtMood | "all", limitCount?: number): Promise<ThoughtNote[]> {
  const db = getAdminDb();
  if (!db) return [];
  try {
    const snap = await db
      .collection("thoughts")
      .where("status", "==", "published")
      .get();
    let items = snap.docs
      .map((d) => ({ id: d.id, ...d.data() }) as ThoughtNote)
      .sort((a, b) => (b.createdAt || "").localeCompare(a.createdAt || ""));
    if (mood && mood !== "all") {
      items = items.filter((n) => n.mood === mood);
    }
    return limitCount ? items.slice(0, limitCount) : items;
  } catch (err) {
    console.error("getPublishedThoughts error:", err);
    return [];
  }
}

export async function getPublishedThoughtById(id: string): Promise<ThoughtNote | null> {
  const db = getAdminDb();
  if (!db) return null;
  try {
    const doc = await db.collection("thoughts").doc(id).get();
    if (!doc.exists) return null;
    const data = doc.data() as ThoughtNote;
    if (data.status !== "published") return null;
    return { ...data, id: doc.id };
  } catch {
    return null;
  }
}

export async function getAdminThoughts(): Promise<ThoughtNote[]> {
  const db = getAdminDb();
  if (!db) return [];
  try {
    const snap = await db.collection("thoughts").orderBy("createdAt", "desc").get();
    return snap.docs.map((d) => ({ id: d.id, ...d.data() }) as ThoughtNote);
  } catch {
    return [];
  }
}

export async function getAdminMedia(): Promise<MediaItem[]> {
  const db = getAdminDb();
  if (!db) return [];
  try {
    const snap = await db.collection("media").orderBy("createdAt", "desc").get();
    return snap.docs.map((d) => ({ id: d.id, ...d.data() }) as MediaItem);
  } catch {
    return [];
  }
}

export async function getGalleryImages(limitCount?: number): Promise<MediaItem[]> {
  const db = getAdminDb();
  if (!db) return [];
  try {
    const snap = await db.collection("media").orderBy("createdAt", "desc").get();
    const items = snap.docs
      .map((d) => ({ id: d.id, ...d.data() }) as MediaItem)
      .filter(
        (m) =>
          (m.mimeType &&
            (m.mimeType.startsWith("image/") || m.mimeType.startsWith("video/"))) ||
          /\.(mp4|webm|mov|ogv)(\?|#|$)/i.test(m.url || "")
      );
    return limitCount ? items.slice(0, limitCount) : items;
  } catch {
    return [];
  }
}

async function fetchLiveTrackOEmbed(
  rawUrl: string,
  source: "spotify" | "youtube"
): Promise<{ title?: string; coverUrl?: string }> {
  try {
    const cleanUrl = source === "spotify" ? rawUrl.split("?")[0] : rawUrl;
    const endpoint =
      source === "spotify"
        ? `https://open.spotify.com/oembed?url=${encodeURIComponent(cleanUrl)}`
        : `https://www.youtube.com/oembed?url=${encodeURIComponent(rawUrl)}&format=json`;
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 2500);
    const res = await fetch(endpoint, {
      signal: ctrl.signal,
      next: { revalidate: 300 },
    });
    clearTimeout(timer);
    if (!res.ok) return {};
    const data = (await res.json()) as { title?: string; thumbnail_url?: string };
    return {
      title: data.title?.trim() || undefined,
      coverUrl: data.thumbnail_url?.trim() || undefined,
    };
  } catch {
    return {};
  }
}

export async function getMusicTracks(limitCount?: number): Promise<MusicTrack[]> {
  const db = getAdminDb();
  if (!db) return [];
  try {
    const snap = await db.collection("music").orderBy("createdAt", "desc").get();
    const allTracks = snap.docs.map(
      (d) => ({ id: d.id, ...d.data() }) as MusicTrack & { customTitle?: boolean }
    );
    const sliced = limitCount ? allTracks.slice(0, limitCount) : allTracks;

    const synced = await Promise.all(
      sliced.map(async (track) => {
        const meta = await fetchLiveTrackOEmbed(track.url, track.source);
        const nextCover = meta.coverUrl || track.coverUrl;
        const nextTitle =
          !track.customTitle && meta.title ? meta.title : track.title;

        if (
          (nextCover && nextCover !== track.coverUrl) ||
          (nextTitle && nextTitle !== track.title)
        ) {
          const patch: Record<string, string> = {};
          if (nextCover && nextCover !== track.coverUrl) patch.coverUrl = nextCover;
          if (nextTitle && nextTitle !== track.title) patch.title = nextTitle;
          db.collection("music")
            .doc(track.id)
            .update(patch)
            .catch(() => null);
        }

        return {
          ...track,
          title: nextTitle,
          ...(nextCover ? { coverUrl: nextCover } : {}),
        };
      })
    );

    return synced;
  } catch {
    return [];
  }
}

export async function getAdminContactMessages(): Promise<ContactMessage[]> {
  const db = getAdminDb();
  if (!db) return [];
  try {
    const snap = await db.collection("contactMessages").orderBy("createdAt", "desc").get();
    return snap.docs.map((d) => ({ id: d.id, ...d.data() }) as ContactMessage);
  } catch {
    return [];
  }
}

export async function getAnalyticsSummary(): Promise<AnalyticsSummary> {
  const db = getAdminDb();
  const emptyDays = [
    { label: "T2", count: 0 },
    { label: "T3", count: 0 },
    { label: "T4", count: 0 },
    { label: "T5", count: 0 },
    { label: "T6", count: 0 },
    { label: "T7", count: 0 },
    { label: "CN", count: 0 },
  ];
  if (!db) {
    return { views7Days: 0, cvDownloads: 0, dailyViews: emptyDays };
  }
  try {
    const doc = await db.collection("analytics").doc("summary").get();
    if (!doc.exists) {
      return { views7Days: 0, cvDownloads: 0, dailyViews: emptyDays };
    }
    const data = doc.data()!;
    return {
      views7Days: Number(data.views7Days || 0),
      cvDownloads: Number(data.cvDownloads || 0),
      dailyViews: Array.isArray(data.dailyViews) && data.dailyViews.length === 7 ? data.dailyViews : emptyDays,
    };
  } catch {
    return { views7Days: 0, cvDownloads: 0, dailyViews: emptyDays };
  }
}
