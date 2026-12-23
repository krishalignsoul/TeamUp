import type { Metadata } from "next";
import BlogList from "./BlogList";
import { BLOG_POSTS, blogContent, pageMetadata } from "@/content/LandingPanel/Blog/blogs";

export const metadata: Metadata = pageMetadata;

export default function BlogPage() {
  return (
    <section className="mx-auto max-w-6xl px-5 pb-24 pt-14 sm:px-6 lg:px-8">
      <div className="mb-12 max-w-2xl">
        <h1 className="text-3xl font-bold tracking-tight text-[#0f1a14] sm:text-4xl">
          {blogContent.title}
        </h1>
        <p className="mt-3 text-base leading-relaxed text-[#4b6355]">
          {blogContent.description}
        </p>
      </div>

      <BlogList posts={BLOG_POSTS} />
    </section>
  );
}
