"use client";

import { PencilIcon, PlusIcon } from "lucide-react";
import { useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import { createLink, updateLink } from "./actions";

type LinkValues = { id: number; url: string; slug: string; title: string };

export function LinkFormDialog({ link }: { link?: LinkValues }) {
  const isEdit = link !== undefined;
  const [open, setOpen] = useState(false);
  const [url, setUrl] = useState(link?.url ?? "");
  const [slug, setSlug] = useState(link?.slug ?? "");
  const [title, setTitle] = useState(link?.title ?? "");
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  function onOpenChange(next: boolean) {
    setOpen(next);
    if (next) {
      setUrl(link?.url ?? "");
      setSlug(link?.slug ?? "");
      setTitle(link?.title ?? "");
      setError(null);
    }
  }

  function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    startTransition(async () => {
      const values = { url, slug, title };
      const result = isEdit
        ? await updateLink({ id: link.id, ...values })
        : await createLink(values);
      if (result.success) {
        setOpen(false);
      } else {
        setError(result.error);
      }
    });
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      {isEdit ? (
        <DialogTrigger
          render={<Button variant="ghost" size="icon" aria-label="Edit link" />}
        >
          <PencilIcon />
        </DialogTrigger>
      ) : (
        <DialogTrigger render={<Button />}>
          <PlusIcon data-icon="inline-start" />
          New link
        </DialogTrigger>
      )}
      <DialogContent>
        <form onSubmit={onSubmit} className="flex flex-col gap-4">
          <DialogHeader>
            <DialogTitle>{isEdit ? "Edit link" : "Create link"}</DialogTitle>
            <DialogDescription>
              {isEdit
                ? "Update the destination, slug or title."
                : "Shorten a URL with a custom slug."}
            </DialogDescription>
          </DialogHeader>
          <FieldGroup>
            <Field>
              <FieldLabel htmlFor="link-url">Destination URL</FieldLabel>
              <Input
                id="link-url"
                type="url"
                placeholder="https://example.com/long-url"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                required
              />
            </Field>
            <Field>
              <FieldLabel htmlFor="link-slug">Slug</FieldLabel>
              <Input
                id="link-slug"
                placeholder="my-link"
                value={slug}
                onChange={(e) => setSlug(e.target.value)}
                required
              />
              <FieldDescription>
                3-32 characters: letters, numbers, - and _.
              </FieldDescription>
            </Field>
            <Field>
              <FieldLabel htmlFor="link-title">Title (optional)</FieldLabel>
              <Input
                id="link-title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
              />
            </Field>
            {error && <FieldError>{error}</FieldError>}
          </FieldGroup>
          <DialogFooter showCloseButton>
            <Button type="submit" disabled={isPending}>
              {isPending && <Spinner data-icon="inline-start" />}
              {isEdit ? "Save changes" : "Create link"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
