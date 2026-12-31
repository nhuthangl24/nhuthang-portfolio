export type PublishStatus = "draft" | "published";

export interface SeoMeta {
  title?: string;
  description?: string;
  ogImage?: string;
}

export interface ProfileData {
  id: string;
  displayName: string;
  eyebrow: string;
  headline: string;
  intro: string;
  roleTitle: string;
  objective: string;
  email: string;
  phone: string;
  city: string;
  github: string;
  linkedin: string;
  avatarUrl: string;
  cvFileUrl: string;
  cvFileName: string;
  specialties: Array<{
    title: string;
    description: string;
  }>;
  updatedAt: string;
}

export interface ExperienceItem {
  id: string;
  role: string;
  company: string;
  period: string;
  bullets: string[];
  visible: boolean;
  order: number;
}

export interface EducationItem {
  id: string;
  major: string;
  school: string;
  period: string;
  bullets: string[];
  visible: boolean;
  order: number;
}

export interface SkillGroup {
  id: string;
  category: string;
  items: string[];
  order: number;
}

export interface CertificationItem {
  id: string;
  name: string;
  issuer: string;
  year: string;
  order: number;
}

export interface ProjectLab {
  id: string;
  title: string;
  slug: string;
  category: string;
  summary: string;
  description: string;
  requirement: string;
  approach: string;
  lesson: string;
  configSnippet: string;
  configHeader: string;
  topologyVariant: "diamond" | "line" | "tree" | "branch";
  thumbnailUrl: string;
  galleryUrls: string[];
  technologies: string[];
  demoUrl: string;
  sourceUrl: string;
  featured: boolean;
  status: PublishStatus;
  seo: SeoMeta;
  createdAt: string;
  updatedAt: string;
  publishedAt: string | null;
}

export interface BlogPost {
  id: string;
  title: string;
  slug: string;
  category: string;
  tags: string[];
  excerpt: string;
  content: string;
  coverImage: string;
  readingMinutes: number;
  views: number;
  featured: boolean;
  status: PublishStatus;
  seo: SeoMeta;
  createdAt: string;
  updatedAt: string;
  publishedAt: string | null;
}

export type ThoughtMood = "vui" | "yen" | "buon";

export interface ThoughtNote {
  id: string;
  content: string;
  mood: ThoughtMood;
  colorVariant: "yellow" | "blue" | "peach" | "green";
  status: PublishStatus;
  coverImage?: string;
  seo?: SeoMeta;
  createdAt: string;
  updatedAt: string;
  publishedAt: string | null;
}

export type CommentStatus = "pending" | "approved" | "hidden";

export interface BlogComment {
  id: string;
  postId: string;
  postTitle: string;
  postSlug: string;
  authorName: string;
  content: string;
  status: CommentStatus;
  createdAt: string;
}

export interface MediaItem {
  id: string;
  name: string;
  caption?: string;
  url: string;
  storagePath: string;
  folder: "profile" | "projects" | "blog" | "thoughts" | "documents" | "gallery";
  mimeType: string;
  sizeBytes: number;
  createdAt: string;
}

export type MusicSource = "spotify" | "youtube";

export interface MusicTrack {
  id: string;
  title: string;
  url: string;
  source: MusicSource;
  mood: string;
  coverUrl?: string;
  gradientIndex: number;
  createdAt: string;
}

export type TetThemeMode = "off" | "me" | "all";

export interface SiteSettings {
  siteTitle: string;
  siteDescription: string;
  defaultOgImage: string;
  footerTagline: string;
  displayName: string;
  roleTitle: string;
  email: string;
  githubUrl: string;
  linkedinUrl: string;
  allowThemeToggle: boolean;
  defaultThoughtPrivate: boolean;
  moderateComments: boolean;
  allowCvDownload: boolean;
  showGallery?: boolean;
  showMusic?: boolean;
  tetMode?: TetThemeMode;
  updatedAt: string;
}

export interface ContactMessage {
  id: string;
  name: string;
  email: string;
  message: string;
  read: boolean;
  createdAt: string;
}

export interface AnalyticsSummary {
  views7Days: number;
  cvDownloads: number;
  dailyViews: Array<{ label: string; count: number }>;
}

export type LixiDrawMode = "random" | "fixed" | "tiered";
export type LixiCampaignStatus = "active" | "paused" | "closed";

export interface LixiTierConfig {
  label: string;
  amount: number;
  count: number;
}

export interface LixiEnvelopeSlot {
  amount: number;
  tierLabel?: string;
}

export interface LixiCampaign {
  id: string;
  code: string;
  title: string;
  hostMessage: string;
  mode: LixiDrawMode;
  status: LixiCampaignStatus;
  totalSlots: number;
  claimedCount: number;
  totalBudget: number;
  claimedAmount: number;
  minAmount?: number;
  maxAmount?: number;
  fixedAmount?: number;
  tiers?: LixiTierConfig[];
  remainingEnvelopes: LixiEnvelopeSlot[];
  accessPin?: string;
  pinHint?: string;
  startsAt?: string | null;
  expiresAt?: string | null;
  showLeaderboardAmounts: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface LixiClaim {
  id: string;
  campaignId: string;
  campaignCode: string;
  recipientName: string;
  amount: number;
  tierLabel?: string;
  seal: string;
  sealReading: string;
  fortuneText: string;
  wishMessage?: string;
  bankCode?: string;
  bankName?: string;
  bankAccount?: string;
  accountHolder?: string;
  paid: boolean;
  paidAt?: string | null;
  deviceToken?: string;
  ipHash?: string;
  claimSecret?: string;
  createdAt: string;
}

export interface PublicLixiCampaign {
  id: string;
  code: string;
  title: string;
  hostMessage: string;
  mode: LixiDrawMode;
  status: LixiCampaignStatus;
  totalSlots: number;
  claimedCount: number;
  remainingCount: number;
  requiresPin: boolean;
  pinHint?: string;
  startsAt?: string | null;
  expiresAt?: string | null;
  showLeaderboardAmounts: boolean;
  createdAt: string;
}

export interface PublicLixiClaim {
  id: string;
  recipientName: string;
  amount?: number;
  tierLabel?: string;
  seal: string;
  wishMessage?: string;
  paid: boolean;
  isTopWinner?: boolean;
  createdAt: string;
}
