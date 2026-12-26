import type { Metadata } from "next";
import { notFound } from "next/navigation";
import BlogDetails from "@/app/LandingPanel/blog/BlogDetails";
import { BLOG_POSTS, blogContent } from "@/content/LandingPanel/Blog/blogs";

interface BlogPostPageProps {
  params: Promise<{ slug: string }>;
}

export function generateStaticParams() {
  return BLOG_POSTS.map((post) => ({ slug: post.slug }));
}

export async function generateMetadata({ params }: BlogPostPageProps): Promise<Metadata> {
  const { slug } = await params;
  const post = BLOG_POSTS.find((item) => item.slug === slug);

  if (!post) {
    return { title: blogContent.notFound };
  }

  return {
    title: `${post.title} — ${blogContent.articleSuffix}`,
    description: post.shortDescription,
  };
}

export default async function BlogPostPage({ params }: BlogPostPageProps) {
  const { slug } = await params;
  const post = BLOG_POSTS.find((item) => item.slug === slug);

  if (!post) {
    notFound();
  }

  return <BlogDetails post={post} />;
}
