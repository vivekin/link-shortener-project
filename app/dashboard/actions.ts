"use server";

import { auth } from "@clerk/nextjs/server";
import { revalidatePath } from "next/cache";
import { deleteLinkById, insertLink, updateLinkById } from "@/data/links";
import {
  createLinkSchema,
  deleteLinkSchema,
  updateLinkSchema,
  type CreateLinkInput,
  type DeleteLinkInput,
  type UpdateLinkInput,
} from "./schemas";

type ActionResult = { success: true } | { success: false; error: string };

function isUniqueViolation(error: unknown): boolean {
  let current: unknown = error;
  while (current && typeof current === "object") {
    if ("code" in current && current.code === "23505") return true;
    current = "cause" in current ? current.cause : undefined;
  }
  return false;
}

export async function createLink(input: CreateLinkInput): Promise<ActionResult> {
  const parsed = createLinkSchema.safeParse(input);
  if (!parsed.success) {
    return { success: false, error: parsed.error.issues[0].message };
  }

  const { userId } = await auth();
  if (!userId) return { success: false, error: "Unauthorized" };

  try {
    await insertLink({
      userId,
      url: parsed.data.url,
      slug: parsed.data.slug,
      title: parsed.data.title || null,
    });
  } catch (error) {
    if (isUniqueViolation(error)) {
      return { success: false, error: "That slug is already taken." };
    }
    return { success: false, error: "Could not create the link." };
  }

  revalidatePath("/dashboard");
  return { success: true };
}

export async function updateLink(input: UpdateLinkInput): Promise<ActionResult> {
  const parsed = updateLinkSchema.safeParse(input);
  if (!parsed.success) {
    return { success: false, error: parsed.error.issues[0].message };
  }

  const { userId } = await auth();
  if (!userId) return { success: false, error: "Unauthorized" };

  try {
    const link = await updateLinkById(parsed.data.id, userId, {
      url: parsed.data.url,
      slug: parsed.data.slug,
      title: parsed.data.title || null,
    });
    if (!link) return { success: false, error: "Link not found." };
  } catch (error) {
    if (isUniqueViolation(error)) {
      return { success: false, error: "That slug is already taken." };
    }
    return { success: false, error: "Could not update the link." };
  }

  revalidatePath("/dashboard");
  return { success: true };
}

export async function deleteLink(input: DeleteLinkInput): Promise<ActionResult> {
  const parsed = deleteLinkSchema.safeParse(input);
  if (!parsed.success) return { success: false, error: "Invalid input" };

  const { userId } = await auth();
  if (!userId) return { success: false, error: "Unauthorized" };

  try {
    const deleted = await deleteLinkById(parsed.data.id, userId);
    if (!deleted) return { success: false, error: "Link not found." };
  } catch {
    return { success: false, error: "Could not delete the link." };
  }

  revalidatePath("/dashboard");
  return { success: true };
}
