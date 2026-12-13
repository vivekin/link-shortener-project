import { auth } from "@clerk/nextjs/server";
import { LinkIcon } from "lucide-react";
import { Suspense } from "react";
import { Badge } from "@/components/ui/badge";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { getLinksByUserId } from "@/data/links";
import { DeleteLinkDialog } from "./delete-link-dialog";
import { LinkFormDialog } from "./link-form-dialog";

const dateFormatter = new Intl.DateTimeFormat("en", { dateStyle: "medium" });

async function LinksTable() {
  const { userId } = await auth.protect();
  const links = await getLinksByUserId(userId);

  if (links.length === 0) {
    return (
      <Empty>
        <EmptyHeader>
          <EmptyMedia variant="icon">
            <LinkIcon />
          </EmptyMedia>
          <EmptyTitle>No links yet</EmptyTitle>
          <EmptyDescription>
            Create your first short link to get started.
          </EmptyDescription>
        </EmptyHeader>
        <EmptyContent>
          <LinkFormDialog />
        </EmptyContent>
      </Empty>
    );
  }

  return (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Title</TableHead>
              <TableHead>Short link</TableHead>
              <TableHead>Destination</TableHead>
              <TableHead className="text-right">Clicks</TableHead>
              <TableHead>Created</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {links.map((link) => (
              <TableRow key={link.id}>
                <TableCell className="font-medium">{link.title ?? "-"}</TableCell>
                <TableCell>
                  <Badge variant="secondary">/{link.slug}</Badge>
                </TableCell>
                <TableCell className="max-w-64 truncate text-muted-foreground">
                  {link.url}
                </TableCell>
                <TableCell className="text-right">{link.clickCount}</TableCell>
                <TableCell>{dateFormatter.format(link.createdAt)}</TableCell>
                <TableCell className="text-right">
                  <LinkFormDialog
                    link={{
                      id: link.id,
                      url: link.url,
                      slug: link.slug,
                      title: link.title ?? "",
                    }}
                  />
                  <DeleteLinkDialog id={link.id} slug={link.slug} />
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
  );
}

export default function DashboardPage() {
  return (
    <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-6 px-4 py-8 sm:px-6">
      <div className="flex items-center justify-between gap-4">
        <div className="flex flex-col gap-1">
          <h1 className="text-3xl font-semibold tracking-tight">Your links</h1>
          <p className="text-muted-foreground">
            Create, edit and delete your short links.
          </p>
        </div>
        <LinkFormDialog />
      </div>
      <Suspense fallback={<Skeleton className="h-64 w-full" />}>
        <LinksTable />
      </Suspense>
    </main>
  );
}
