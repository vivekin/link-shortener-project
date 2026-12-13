import { z } from "zod";

const linkFields = {
  url: z.url({ protocol: /^https?$/, error: "Enter a valid http(s) URL." }).max(2048),
  slug: z
    .string()
    .min(3, "Slug must be at least 3 characters.")
    .max(32, "Slug must be at most 32 characters.")
    .regex(/^[a-zA-Z0-9_-]+$/, "Use only letters, numbers, - and _."),
  title: z.string().trim().max(255, "Title must be at most 255 characters."),
};

export const createLinkSchema = z.object(linkFields);
export type CreateLinkInput = z.infer<typeof createLinkSchema>;

export const updateLinkSchema = z.object({
  id: z.number().int().positive(),
  ...linkFields,
});
export type UpdateLinkInput = z.infer<typeof updateLinkSchema>;

export const deleteLinkSchema = z.object({
  id: z.number().int().positive(),
});
export type DeleteLinkInput = z.infer<typeof deleteLinkSchema>;
