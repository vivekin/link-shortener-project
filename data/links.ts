import { and, desc, eq, sql } from "drizzle-orm";
import { db } from "@/db";
import { linksTable } from "@/db/schema";

export type Link = typeof linksTable.$inferSelect;
export type NewLink = typeof linksTable.$inferInsert;
export type LinkChanges = Pick<NewLink, "slug" | "url" | "title">;

export async function getLinksByUserId(userId: string): Promise<Link[]> {
  return db
    .select()
    .from(linksTable)
    .where(eq(linksTable.userId, userId))
    .orderBy(desc(linksTable.createdAt));
}

export async function getLinkBySlug(
  slug: string,
): Promise<Pick<Link, "id" | "url" | "expiresAt"> | undefined> {
  const [link] = await db
    .select({
      id: linksTable.id,
      url: linksTable.url,
      expiresAt: linksTable.expiresAt,
    })
    .from(linksTable)
    .where(eq(linksTable.slug, slug))
    .limit(1);
  return link;
}

export async function incrementLinkClickCount(id: number): Promise<void> {
  await db
    .update(linksTable)
    .set({ clickCount: sql`${linksTable.clickCount} + 1` })
    .where(eq(linksTable.id, id));
}

export async function insertLink(values: NewLink): Promise<Link> {
  const [link] = await db.insert(linksTable).values(values).returning();
  return link;
}

export async function updateLinkById(
  id: number,
  userId: string,
  values: LinkChanges,
): Promise<Link | undefined> {
  const [link] = await db
    .update(linksTable)
    .set(values)
    .where(and(eq(linksTable.id, id), eq(linksTable.userId, userId)))
    .returning();
  return link;
}

export async function deleteLinkById(
  id: number,
  userId: string,
): Promise<boolean> {
  const deleted = await db
    .delete(linksTable)
    .where(and(eq(linksTable.id, id), eq(linksTable.userId, userId)))
    .returning({ id: linksTable.id });
  return deleted.length > 0;
}
