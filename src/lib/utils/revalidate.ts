import { revalidatePath } from "next/cache";

export function revalidatePublicSite() {
  revalidatePath("/", "page");
  revalidatePath("/cv", "page");
  revalidatePath("/projects", "page");
  revalidatePath("/projects/[slug]", "page");
  revalidatePath("/blog", "page");
  revalidatePath("/blog/[slug]", "page");
  revalidatePath("/thoughts", "page");
  revalidatePath("/gallery", "page");
  revalidatePath("/music", "page");
  revalidatePath("/contact", "page");
  revalidatePath("/sitemap.xml", "page");
}
