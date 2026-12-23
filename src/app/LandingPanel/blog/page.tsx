import type { Metadata } from "next";
import BlogList from "./BlogList";
import { BLOG_POSTS } from "@/content/LandingPanel/Blog/blogs";

export const metadata: Metadata = {
  title: "Blog — TeamUp",
  description:
    "Read sample sports community articles, turf guides, and tournament tips on TeamUp.",
};

export default function BlogPage() {
  return (
    <section className="mx-auto max-w-6xl px-5 pb-24 pt-14 sm:px-6 lg:px-8">
      <div className="mb-12 max-w-2xl">
        <h1 className="text-3xl font-bold tracking-tight text-[#0f1a14] sm:text-4xl">
          Blog
        </h1>
        <p className="mt-3 text-base leading-relaxed text-[#4b6355]">
          Stories, turf guides, and practical tips for local football, cricket, and badminton
          players.
        </p>
      </div>

      <BlogList posts={BLOG_POSTS} />
    </section>
  );
}
