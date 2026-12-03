import { getBlogPosts } from "@/lib/blogPosts";
import BlogListContent from "./BlogListContent";

export const revalidate = 30;

export default async function BlogPage() {
  const posts = await getBlogPosts();
  return <BlogListContent posts={posts} />;
}
