"use client";

import Image from "next/image";
import { useEffect, useMemo, useState } from "react";
import type { BlogPost } from "@/lib/blog";

type BlogApiResponse = {
  data?: BlogPost;
  error?: string;
};

const fallbackTags = ["Parenting", "Health", "Child care"];
const defaultBlogItemId = "11144";

export default function BlogPage() {
  const [blog, setBlog] = useState<BlogPost | null>(null);
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const controller = new AbortController();

    async function loadBlog() {
      try {
        setIsLoading(true);
        setError("");
        setBlog(null);

        const itemId = getItemIdFromUrl();

        const response = await fetch(`/api/blog?itemId=${encodeURIComponent(itemId)}`, {
          signal: controller.signal,
        });
        const payload = (await response.json()) as BlogApiResponse;

        if (!response.ok || !payload.data) {
          throw new Error(payload.error || "Unable to load this blog right now.");
        }

        setBlog(payload.data);
      } catch (requestError) {
        if (requestError instanceof DOMException && requestError.name === "AbortError") {
          return;
        }

        setError(
          requestError instanceof Error
            ? requestError.message
            : "Something went wrong while loading the blog.",
        );
      } finally {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      }
    }

    loadBlog();

    return () => controller.abort();
  }, []);

  return (
    <main className="min-h-screen bg-[#2d2d2d] text-slate-900 md:bg-slate-100">
      <div className="mx-auto min-h-screen w-full max-w-[360px] bg-white shadow-2xl md:max-w-6xl md:bg-transparent md:px-6 md:py-8 md:shadow-none">
        <BlogHeader />

        {isLoading ? (
          <BlogSkeleton />
        ) : error ? (
          <ErrorState message={error} />
        ) : blog ? (
          <BlogArticle blog={blog} />
        ) : null}
      </div>
    </main>
  );
}

function getItemIdFromUrl(): string {
  const itemId = new URLSearchParams(window.location.search).get("itemId")?.trim();

  return itemId || defaultBlogItemId;
}

function BlogHeader() {
  return (
    <header className="sticky top-0 z-20 flex h-[88px] w-full items-center gap-3 border-b border-slate-100 bg-white px-4 opacity-100 md:static md:mb-5 md:h-auto md:rounded-2xl md:border md:px-6 md:py-4 md:shadow-sm">
      <button
        aria-label="Go back"
        className="grid size-9 place-items-center rounded-full text-2xl text-slate-700 transition hover:bg-slate-100"
        type="button"
      >
        ‹
      </button>
      <div>
        <p className="text-sm font-bold text-slate-800 md:text-lg">Blogs and Vlogs</p>
        <p className="hidden text-xs text-slate-500 md:block">Home &gt; Blog &gt; Blog Name</p>
      </div>
    </header>
  );
}

function BlogArticle({ blog }: { blog: BlogPost }) {
  const tags = blog.tags.length > 0 ? blog.tags : fallbackTags;
  const publishedDate = formatDate(blog.publishedAt);
  const updatedDate = formatDate(blog.updatedAt);
  const articleLinks = useMemo(() => buildArticleLinks(blog.content), [blog.content]);

  return (
    <div className="md:grid md:grid-cols-[minmax(0,1fr)_320px] md:gap-6">
      <article className="overflow-hidden bg-white md:rounded-3xl md:border md:border-slate-200 md:shadow-sm">
        <section className="mx-auto flex min-h-[145px] w-[341px] flex-col gap-[10px] p-[10px] opacity-100 md:h-auto md:w-auto md:px-8 md:pb-4 md:pt-8">
          <p className="text-[11px] text-slate-500 md:hidden">Home&gt;Blog&gt;Blog Name</p>
          <h1 className="line-clamp-2 text-xl font-extrabold leading-tight text-slate-900 md:text-4xl">
            {blog.title}
          </h1>
          <p className="line-clamp-2 text-sm leading-6 text-slate-600 md:max-w-3xl md:text-base">
            {blog.excerpt}
          </p>

          <div className="-mx-[10px] flex h-[26px] w-[341px] shrink-0 items-center justify-between px-[10px] text-xs font-medium text-slate-700 opacity-100 md:mx-0 md:h-auto md:w-auto md:flex-wrap md:justify-start md:gap-3 md:px-0">
            <span className="min-w-0 flex-1 truncate">
              {blog.ageGroup ? `Age Group: ${blog.ageGroup}` : "Age Group: All"}
            </span>
            <span className="whitespace-nowrap">
              {blog.views ? `${blog.views} views` : `${blog.readingTime} min read`}
            </span>
          </div>

          <AuthorRow blog={blog} />
        </section>

        <CoverImage blog={blog} />

        <section className="flex items-center justify-between border-b border-slate-100 px-4 py-3 text-[11px] text-slate-400 md:px-8 md:text-sm">
          <span>{publishedDate ? `Published: ${publishedDate}` : "Published recently"}</span>
          <span>{updatedDate ? `Updated: ${updatedDate}` : "Updated recently"}</span>
        </section>

        <section className="px-4 py-5 md:px-8 md:py-8">
          <div className="mb-5 flex flex-wrap gap-2">
            {(blog.category ? [blog.category, ...tags] : tags).slice(0, 6).map((tag) => (
              <span
                className="rounded-full bg-orange-50 px-3 py-1 text-xs font-semibold text-orange-600"
                key={tag}
              >
                {tag}
              </span>
            ))}
          </div>

          {articleLinks.length > 0 ? <InThisArticle links={articleLinks} /> : null}

          <div
            className="blog-content"
            dangerouslySetInnerHTML={{
              __html: blog.content,
            }}
          />
        </section>
      </article>

      <aside className="space-y-5 bg-white px-4 pb-6 md:bg-transparent md:px-0 md:pb-0">
        <QuickFact />
        <AuthorCard blog={blog} />
      </aside>
    </div>
  );
}

function AuthorRow({ blog }: { blog: BlogPost }) {
  return (
    <div className="h-[39px] w-full max-w-full overflow-x-auto overflow-y-hidden rounded-xl border border-slate-100 bg-white opacity-100 shadow-sm md:w-[628px]">
      <div className="flex h-full min-w-max items-center gap-[8px] px-2">
        <Avatar src={blog.author.avatar} name={blog.author.name} />
        <div className="shrink-0">
          <p className="text-[10px] font-semibold text-slate-400">Author</p>
          <p className="text-xs font-bold text-slate-900 md:text-sm">{blog.author.name}</p>
        </div>
        <div className="h-8 w-px shrink-0 bg-slate-100" />
        <div className="shrink-0">
          <p className="text-[10px] font-semibold text-slate-400">Reviewed By</p>
          <p className="text-xs font-bold text-slate-900 md:text-sm">Parentune Editorial Team</p>
        </div>
      </div>
    </div>
  );
}

function CoverImage({ blog }: { blog: BlogPost }) {
  return (
    <div className="relative mx-auto h-[194px] w-[320px] overflow-hidden rounded-[10px] bg-slate-100 opacity-100 md:h-auto md:w-full md:rounded-none md:aspect-[16/7]">
      {blog.coverImage ? (
        <Image
          alt={blog.title}
          className="object-cover"
          fill
          priority
          sizes="(min-width: 768px) 760px, 100vw"
          src={blog.coverImage}
        />
      ) : (
        <div className="grid h-full place-items-center bg-orange-50 px-6 text-center text-sm font-semibold text-orange-600">
          Parentune Blog
        </div>
      )}
    </div>
  );
}

function InThisArticle({
  links,
}: {
  links: string[];
}) {
  return (
    <nav
      aria-label="In this article"
      className="mb-6 rounded-r-xl border-l-4 border-orange-400 bg-slate-50 p-4 md:mb-8 md:rounded-2xl md:border md:border-l-4 md:border-slate-200 md:border-l-orange-400 md:bg-white md:p-6 md:shadow-sm"
    >
      <h2 className="mb-3 text-2xl font-extrabold text-orange-500 md:text-xl">In This Article</h2>
      <ul className="space-y-2 text-sm font-semibold text-teal-700 md:grid md:grid-cols-2 md:gap-x-6 md:gap-y-3 md:space-y-0">
        {links.map((link) => (
          <li className="flex gap-2" key={link}>
            <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-orange-400" />
            <span>{link}</span>
          </li>
        ))}
      </ul>
    </nav>
  );
}

function QuickFact() {
  return (
    <section className="rounded-2xl border border-orange-200 bg-orange-50 p-5 shadow-sm">
      <h2 className="text-2xl font-extrabold text-orange-500">Quick Fact</h2>
      <p className="mt-3 text-sm leading-6 text-slate-700">
        Blog images reserve their display space, the main image is prioritized, and content cards
        keep stable dimensions to protect LCP and CLS.
      </p>
    </section>
  );
}

function AuthorCard({ blog }: { blog: BlogPost }) {
  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <p className="text-xs font-bold uppercase tracking-wide text-slate-400">Written by</p>
      <div className="mt-3 flex items-center gap-3">
        <Avatar src={blog.author.avatar} name={blog.author.name} />
        <div>
          <p className="font-bold text-slate-900">{blog.author.name}</p>
          <p className="text-sm text-slate-500">Parentune contributor</p>
        </div>
      </div>
    </section>
  );
}

function Avatar({ src, name }: { src?: string; name: string }) {
  return (
    <div className="relative size-10 shrink-0 overflow-hidden rounded-full bg-slate-100">
      {src ? (
        <Image alt={name} className="object-cover" fill sizes="40px" src={src} />
      ) : (
        <div className="grid h-full place-items-center text-sm font-bold text-teal-700">
          {name.charAt(0).toUpperCase()}
        </div>
      )}
    </div>
  );
}

function BlogSkeleton() {
  return (
    <div className="animate-pulse md:grid md:grid-cols-[minmax(0,1fr)_320px] md:gap-6">
      <article className="bg-white md:rounded-3xl md:border md:border-slate-200">
        <div className="space-y-4 px-4 py-5 md:px-8 md:py-8">
          <div className="h-4 w-36 rounded bg-slate-200" />
          <div className="h-7 w-4/5 rounded bg-slate-200 md:h-10" />
          <div className="h-4 w-full rounded bg-slate-200" />
          <div className="h-4 w-2/3 rounded bg-slate-200" />
          <div className="h-12 w-full max-w-md rounded-xl bg-slate-100" />
        </div>
        <div className="aspect-[16/10] bg-slate-200 md:aspect-[16/7]" />
        <div className="space-y-3 px-4 py-6 md:px-8">
          {Array.from({ length: 8 }).map((_, index) => (
            <div className="h-4 rounded bg-slate-100" key={index} />
          ))}
        </div>
      </article>
      <div className="hidden space-y-5 md:block">
        <div className="h-56 rounded-2xl bg-white" />
        <div className="h-40 rounded-2xl bg-white" />
      </div>
    </div>
  );
}

function ErrorState({ message }: { message: string }) {
  return (
    <section className="mx-4 mt-8 rounded-2xl border border-red-100 bg-red-50 p-5 text-red-700 md:mx-auto md:max-w-2xl">
      <h1 className="text-lg font-extrabold">Unable to load blog</h1>
      <p className="mt-2 text-sm leading-6">{message}</p>
      <button
        className="mt-4 rounded-full bg-red-600 px-4 py-2 text-sm font-bold text-white transition hover:bg-red-700"
        onClick={() => window.location.reload()}
        type="button"
      >
        Try again
      </button>
    </section>
  );
}

function buildArticleLinks(html: string): string[] {
  const headingMatches = [...html.matchAll(/<h[2-3][^>]*>(.*?)<\/h[2-3]>/gi)]
    .map((match) => stripHtml(match[1]))
    .filter(Boolean);

  if (headingMatches.length > 0) {
    return headingMatches.slice(0, 7);
  }

  return [
    "Key Pointers",
    "What is this blog about?",
    "Important details parents should know",
    "How Parentune explains it",
  ];
}

function formatDate(value?: string): string {
  if (!value) {
    return "";
  }

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return value;
  }

  return new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "2-digit",
    year: "2-digit",
  }).format(date);
}

function stripHtml(value: string): string {
  return value.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
}
