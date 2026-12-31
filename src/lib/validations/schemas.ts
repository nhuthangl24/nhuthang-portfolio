import { z } from "zod";

export const slugRegex = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export const seoSchema = z
  .object({
    title: z.string().max(120).optional().default(""),
    description: z.string().max(300).optional().default(""),
    ogImage: z.string().max(500).optional().default(""),
  })
  .optional()
  .default({ title: "", description: "", ogImage: "" });

export const blogPostSchema = z.object({
  title: z.string().trim().min(2, "Tiêu đề tối thiểu 2 ký tự").max(200),
  slug: z
    .string()
    .trim()
    .min(2, "Đường dẫn tối thiểu 2 ký tự")
    .max(150)
    .regex(slugRegex, "Đường dẫn chỉ gồm chữ thường, số và dấu gạch ngang"),
  category: z.string().trim().min(1, "Vui lòng nhập chủ đề").max(60),
  tags: z.array(z.string().trim().min(1).max(40)).optional().default([]),
  excerpt: z.string().trim().max(400).optional().default(""),
  content: z.string().trim().min(1, "Nội dung không được để trống"),
  coverImage: z.string().max(500).optional().default(""),
  readingMinutes: z.number().int().min(1).max(120).optional().default(3),
  featured: z.boolean().optional().default(false),
  status: z.enum(["draft", "published"]),
  publishedAt: z.string().nullable().optional(),
  seo: seoSchema,
});

export const projectLabSchema = z.object({
  title: z.string().trim().min(2, "Tên lab tối thiểu 2 ký tự").max(160),
  slug: z
    .string()
    .trim()
    .min(2, "Đường dẫn tối thiểu 2 ký tự")
    .max(150)
    .regex(slugRegex, "Đường dẫn chỉ gồm chữ thường, số và dấu gạch ngang"),
  category: z.string().trim().min(1, "Vui lòng nhập danh mục").max(60),
  summary: z.string().trim().min(2, "Mô tả ngắn tối thiểu 2 ký tự").max(300),
  description: z.string().trim().max(5000).optional().default(""),
  requirement: z.string().trim().max(1000).optional().default(""),
  approach: z.string().trim().max(1000).optional().default(""),
  lesson: z.string().trim().max(1000).optional().default(""),
  configSnippet: z.string().max(10000).optional().default(""),
  configHeader: z.string().max(120).optional().default("switch · cấu hình mẫu"),
  topologyVariant: z.enum(["diamond", "line", "tree", "branch"]).optional().default("diamond"),
  thumbnailUrl: z.string().max(500).optional().default(""),
  galleryUrls: z.array(z.string().max(500)).optional().default([]),
  technologies: z.array(z.string().trim().min(1).max(40)).min(1, "Nhập ít nhất 1 công nghệ"),
  demoUrl: z.string().max(500).optional().default(""),
  sourceUrl: z.string().max(500).optional().default(""),
  featured: z.boolean().optional().default(false),
  status: z.enum(["draft", "published"]),
  seo: seoSchema,
});

export const thoughtNoteSchema = z.object({
  content: z.string().trim().min(2, "Nội dung quá ngắn").max(2000),
  mood: z.enum(["vui", "yen", "buon"]),
  colorVariant: z.enum(["yellow", "blue", "peach", "green"]).optional().default("yellow"),
  status: z.enum(["draft", "published"]),
  coverImage: z.string().max(500).optional().default(""),
  seo: seoSchema,
});

export const commentCreateSchema = z.object({
  postId: z.string().trim().min(1),
  postTitle: z.string().trim().min(1).max(200),
  postSlug: z.string().trim().min(1).max(150),
  authorName: z.string().trim().min(2, "Tên tối thiểu 2 ký tự").max(60),
  content: z.string().trim().min(2, "Nội dung bình luận tối thiểu 2 ký tự").max(1000),
  honeypot: z.string().max(0).optional().default(""),
});

export const contactCreateSchema = z.object({
  name: z.string().trim().min(2, "Vui lòng nhập tên").max(80),
  email: z.string().trim().email("Email không hợp lệ").max(120),
  message: z.string().trim().min(5, "Lời nhắn tối thiểu 5 ký tự").max(2000),
  honeypot: z.string().max(0).optional().default(""),
});

export const profileUpdateSchema = z.object({
  displayName: z.string().trim().min(1).max(80),
  eyebrow: z.string().trim().max(120),
  headline: z.string().trim().min(2).max(200),
  intro: z.string().trim().max(400),
  roleTitle: z.string().trim().min(1).max(100),
  objective: z.string().trim().max(1000),
  email: z.string().trim().max(120),
  phone: z.string().trim().max(40),
  city: z.string().trim().max(80),
  github: z.string().trim().max(200),
  linkedin: z.string().trim().max(200),
  avatarUrl: z.string().max(500).optional().default(""),
  cvFileUrl: z.string().max(500).optional().default(""),
  cvFileName: z.string().max(200).optional().default(""),
  specialties: z
    .array(
      z.object({
        title: z.string().trim().min(1).max(80),
        description: z.string().trim().min(1).max(300),
      })
    )
    .optional()
    .default([]),
});

export const experienceSchema = z.object({
  role: z.string().trim().min(1).max(120),
  company: z.string().trim().min(1).max(120),
  period: z.string().trim().min(1).max(60),
  bullets: z.array(z.string().trim().min(1).max(300)),
  visible: z.boolean().default(true),
  order: z.number().int().min(0).default(0),
});

export const educationSchema = z.object({
  major: z.string().trim().min(1).max(120),
  school: z.string().trim().min(1).max(120),
  period: z.string().trim().min(1).max(60),
  bullets: z.array(z.string().trim().min(1).max(300)),
  visible: z.boolean().default(true),
  order: z.number().int().min(0).default(0),
});

export const siteSettingsSchema = z.object({
  siteTitle: z.string().trim().min(1).max(120),
  siteDescription: z.string().trim().max(300),
  defaultOgImage: z.string().max(500).optional().default(""),
  footerTagline: z.string().trim().max(240),
  displayName: z.string().trim().min(1).max(80),
  roleTitle: z.string().trim().min(1).max(100),
  email: z.string().trim().max(120),
  githubUrl: z.string().trim().max(240),
  linkedinUrl: z.string().trim().max(240),
  allowThemeToggle: z.boolean(),
  defaultThoughtPrivate: z.boolean(),
  moderateComments: z.boolean(),
  allowCvDownload: z.boolean(),
  showGallery: z.boolean().optional().default(true),
  showMusic: z.boolean().optional().default(true),
  tetMode: z.enum(["off", "me", "all"]).optional().default("off"),
});

export const musicTrackSchema = z.object({
  title: z.string().trim().max(120).optional().default(""),
  url: z
    .string()
    .trim()
    .url("Link không hợp lệ")
    .refine(
      (val) =>
        val.includes("spotify.com") ||
        val.includes("youtube.com") ||
        val.includes("youtu.be"),
      "Chỉ hỗ trợ link Spotify hoặc YouTube"
    ),
  mood: z.string().trim().max(80).optional().default(""),
});

export const lixiTierSchema = z.object({
  label: z.string().trim().min(1).max(60),
  amount: z.number().int().min(0).max(50_000_000),
  count: z.number().int().min(1).max(200),
});

export const lixiCampaignCreateSchema = z.object({
  title: z.string().trim().min(2, "Vui lòng nhập tiêu đề đợt lì xì").max(120),
  code: z
    .string()
    .trim()
    .max(60)
    .optional()
    .default(""),
  hostMessage: z
    .string()
    .trim()
    .max(400)
    .optional()
    .default("Chúc cậu năm mới vạn sự bình an, công việc hanh thông và luôn nhiều niềm vui!"),
  mode: z.enum(["random", "fixed", "tiered"]),
  totalSlots: z.number().int().min(1).max(200).optional().default(5),
  totalBudget: z.number().int().min(0).max(100_000_000).optional().default(100_000),
  minAmount: z.number().int().min(1000).max(50_000_000).optional().default(10_000),
  maxAmount: z.number().int().min(1000).max(50_000_000).optional().default(50_000),
  fixedAmount: z.number().int().min(0).max(50_000_000).optional().default(20_000),
  tiers: z.array(lixiTierSchema).optional().default([]),
  accessPin: z.string().trim().max(40).optional().default(""),
  pinHint: z.string().trim().max(120).optional().default(""),
  startsAt: z.string().nullable().optional().default(null),
  expiresAt: z.string().nullable().optional().default(null),
  showLeaderboardAmounts: z.boolean().optional().default(true),
});

export const lixiClaimDrawSchema = z.object({
  recipientName: z.string().trim().min(1, "Nhập tên hoặc nickname của cậu nha").max(50),
  pin: z.string().trim().max(40).optional().default(""),
  deviceToken: z.string().trim().max(120).optional().default(""),
});

export const lixiBankSubmitSchema = z.object({
  claimId: z.string().trim().min(1),
  claimSecret: z.string().trim().max(120).optional().default(""),
  bankCode: z.string().trim().max(20).optional().default(""),
  bankAccount: z.string().trim().max(40).optional().default(""),
  accountHolder: z.string().trim().max(80).optional().default(""),
  wishMessage: z.string().trim().max(300).optional().default(""),
});
