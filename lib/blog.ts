export type BlogAuthor = {
  name: string;
  avatar?: string;
};

export type BlogPost = {
  id: number;
  title: string;
  excerpt: string;
  content: string;
  author: BlogAuthor;
  publishedAt?: string;
  updatedAt?: string;
  category?: string;
  tags: string[];
  coverImage?: string;
  readingTime: number;
  ageGroup?: string;
  views?: string;
};

type ApiRecord = Record<string, unknown>;

const BLOG_API_URL = "https://qa7.parentune.com/api/blog/blogs/v4/blog";
export const DEFAULT_BLOG_ITEM_ID = "11144";

const REQUEST_HEADERS = {
  accept: "application/json",
  "accept-language": "en-US,en;q=0.9",
  lang: "en",
  guestuid: "8903d41a83f5a70e92a27f62755631f8",
};

export async function fetchBlogPost(
  itemId: string = DEFAULT_BLOG_ITEM_ID,
  signal?: AbortSignal,
): Promise<BlogPost> {
  const response = await fetch(buildBlogApiUrl(itemId), {
    headers: REQUEST_HEADERS,
    signal,
  });

  if (!response.ok) {
    throw new Error(`Blog request failed with status ${response.status}`);
  }

  const json = (await response.json()) as ApiRecord;
  return normalizeBlogPost(json);
}

function buildBlogApiUrl(itemId: string): string {
  const url = new URL(BLOG_API_URL);
  url.searchParams.set("itemId", itemId);

  return url.toString();
}

function normalizeBlogPost(response: ApiRecord): BlogPost {
  const source = isRecord(response.data) ? response.data : response;
  const author = isRecord(source.author) ? source.author : undefined;
  const rawTags = source.tags ?? source.mappedInterests;
  const content = pickString(source.content, source.description, source.summary);
  const excerpt = pickString(source.excerpt, source.summary) || stripHtml(content).slice(0, 150);
  const coverImage = pickString(source.coverImage, source.thumbNail, source.thumb);

  return {
    id: pickNumber(source.id, source.itemId) ?? 0,
    title: pickString(source.title) || "Parentune Blog",
    excerpt: stripHtml(excerpt),
    content,
    author: {
      name: pickString(author?.name, source.bloggerName) || "Parentune",
      avatar: pickString(author?.avatar, source.bloggerAvatar),
    },
    publishedAt: pickString(source.publishedAt, source.pDate, source.cdate),
    updatedAt: pickString(source.updatedAt, source.mDate),
    category: pickString(source.category, source.primaryAgeGroup),
    tags: normalizeTags(rawTags),
    coverImage,
    readingTime: pickNumber(source.readingTime) ?? estimateReadingTime(content),
    ageGroup: normalizeAgeGroup(source.ageGroups),
    views: pickString(source.viewsCount),
  };
}

function pickString(...values: unknown[]): string {
  for (const value of values) {
    if (typeof value === "string" && value.trim()) {
      return value.trim();
    }
  }

  return "";
}

function pickNumber(...values: unknown[]): number | undefined {
  for (const value of values) {
    if (typeof value === "number") {
      return value;
    }

    if (typeof value === "string") {
      const parsed = Number.parseInt(value, 10);
      if (!Number.isNaN(parsed)) {
        return parsed;
      }
    }
  }

  return undefined;
}

function normalizeTags(value: unknown): string[] {
  if (!Array.isArray(value)) {
    return [];
  }

  return value
    .map((tag) => {
      if (typeof tag === "string") {
        return tag;
      }

      if (isRecord(tag)) {
        return pickString(tag.name, tag.title, tag.label);
      }

      return "";
    })
    .filter(Boolean)
    .slice(0, 6);
}

function normalizeAgeGroup(value: unknown): string | undefined {
  if (!Array.isArray(value) || value.length === 0) {
    return undefined;
  }

  const label = value
    .map((item) => (isRecord(item) ? pickString(item.name, item.title, item.ageGroup) : ""))
    .filter(Boolean)
    .join(", ");

  return label || undefined;
}

function estimateReadingTime(html: string): number {
  const words = stripHtml(html).split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.ceil(words / 220));
}

function stripHtml(html: string): string {
  return html.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
}

function isRecord(value: unknown): value is ApiRecord {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}
