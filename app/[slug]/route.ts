import { NextResponse } from "next/server";
import { getLinkBySlug, incrementLinkClickCount } from "@/data/links";

export async function GET(
  _request: Request,
  ctx: RouteContext<"/[slug]">,
) {
  const { slug } = await ctx.params;
  const link = await getLinkBySlug(slug);

  if (!link || (link.expiresAt && link.expiresAt <= new Date())) {
    return new NextResponse("Link not found", { status: 404 });
  }

  let target: URL;
  try {
    target = new URL(link.url);
  } catch {
    return new NextResponse("Link not found", { status: 404 });
  }

  if (target.protocol !== "http:" && target.protocol !== "https:") {
    return new NextResponse("Link not found", { status: 404 });
  }

  try {
    await incrementLinkClickCount(link.id);
  } catch (error) {
    // Never block the redirect because analytics failed
    console.error("Failed to record click", error);
  }

  // 307 so browsers don't cache the redirect and expired/changed links resolve correctly
  return NextResponse.redirect(target, 307);
}
