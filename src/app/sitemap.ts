import type { MetadataRoute } from "next";
import {
  getPublishedBlogPosts,
  getPublishedProjects,
  getPublishedThoughts,
  getSiteSettings,
} from "@/services/firestore";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
  const settings = await getSiteSettings();

  const staticRoutes: MetadataRoute.Sitemap = [
    "",
    "/cv",
    "/projects",
    "/blog",
    ...(settings.showGallery !== false ? ["/gallery"] : []),
    ...(settings.showMusic !== false ? ["/music"] : []),
    "/thoughts",
    "/contact",
  ].map((route) => ({
    url: `${baseUrl}${route}`,
  }));

  const [posts, projects, thoughts] = await Promise.all([
    getPublishedBlogPosts(),
    getPublishedProjects(),
    getPublishedThoughts("all"),
  ]);

  const postRoutes: MetadataRoute.Sitemap = posts.map((p) => ({
    url: `${baseUrl}/blog/${p.slug}`,
    lastModified: new Date(p.updatedAt || p.createdAt),
  }));

  const projectRoutes: MetadataRoute.Sitemap = projects.map((p) => ({
    url: `${baseUrl}/projects/${p.slug}`,
    lastModified: new Date(p.updatedAt || p.createdAt),
  }));

  const thoughtRoutes: MetadataRoute.Sitemap = thoughts.map((t) => ({
    url: `${baseUrl}/thoughts/${t.id}`,
    lastModified: new Date(t.updatedAt || t.createdAt),
  }));

  return [...staticRoutes, ...postRoutes, ...projectRoutes, ...thoughtRoutes];
}
