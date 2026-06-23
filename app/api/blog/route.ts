import { NextRequest, NextResponse } from "next/server";
import { DEFAULT_BLOG_ITEM_ID, fetchBlogPost } from "@/lib/blog";

export const revalidate = 300;

export async function GET(request: NextRequest) {
  try {
    const itemId = getItemId(request.nextUrl.searchParams);
    const blog = await fetchBlogPost(itemId);
    return NextResponse.json({ data: blog });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unable to fetch blog";

    return NextResponse.json(
      { error: message },
      {
        status: 502,
      },
    );
  }
}

function getItemId(searchParams: URLSearchParams): string {
  const itemId = searchParams.get("itemId")?.trim() || DEFAULT_BLOG_ITEM_ID;

  if (!/^\d+$/.test(itemId)) {
    throw new Error("Invalid blog itemId. Please provide a numeric itemId.");
  }

  return itemId;
}
