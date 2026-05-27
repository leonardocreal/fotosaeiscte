import Link from "next/link";
import { Eye, Pencil, Plus, Trash2 } from "lucide-react";
import { CopyLinkButton } from "@/components/admin/copy-link-button";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { requireAdmin } from "@/lib/auth";
import { fetchDrivePhotos } from "@/lib/drive";
import { prisma } from "@/lib/prisma";
import { absoluteUrl, formatDate } from "@/lib/utils";
import { deleteEventAction, toggleEventPublishedAction } from "../actions";

export const dynamic = "force-dynamic";

export default async function EventsAdminPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  await requireAdmin();
  const { q } = await searchParams;
  const events = await prisma.event.findMany({
    where: q
      ? {
          OR: [
            { name: { contains: q, mode: "insensitive" } },
            { slug: { contains: q, mode: "insensitive" } },
          ],
        }
      : undefined,
    orderBy: { updatedAt: "desc" },
  });
  const rows = await Promise.all(
    events.map(async (event) => ({
      event,
      preview: event.googleDriveFolderId
        ? await fetchDrivePhotos(event.googleDriveFolderId, event.photoSortOrder)
        : null,
      publicUrl: absoluteUrl(`/eventos/${event.slug}`),
    })),
  );

  return (
    <div className="grid gap-5">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black">Gerir eventos</h1>
          <p className="mt-1 text-zinc-500">Pesquisa, publica, pré-visualiza e mantém as galerias em ordem.</p>
        </div>
        <Link href="/admin/eventos/novo">
          <Button><Plus className="size-4" />Novo evento</Button>
        </Link>
      </div>

      <form className="max-w-sm">
        <input
          name="q"
          placeholder="Pesquisar eventos"
          defaultValue={q}
          className="h-10 w-full rounded-md border border-zinc-200 bg-white px-3 text-sm"
        />
      </form>

      <div className="overflow-hidden rounded-lg border border-zinc-200 bg-white shadow-sm">
        <div className="grid min-w-[900px] grid-cols-[1.4fr_120px_120px_150px_1fr] items-center border-b border-zinc-200 bg-zinc-50 px-4 py-3 text-sm font-semibold text-zinc-600">
          <span>Evento</span>
          <span>Data</span>
          <span>Estado</span>
          <span>Fotos</span>
          <span className="text-right">Ações</span>
        </div>
        {rows.map(({ event, preview, publicUrl }) => (
            <div key={event.id} className="grid min-w-[900px] grid-cols-[1.4fr_120px_120px_150px_1fr] items-center border-b border-zinc-100 px-4 py-3 text-sm last:border-0">
              <div>
                <p className="font-semibold">{event.name}</p>
                <p className="text-zinc-500">/{event.slug}</p>
              </div>
              <span>{formatDate(event.date)}</span>
              <span>
                <Badge className={event.isPublished ? "bg-emerald-100 text-emerald-800" : ""}>
                  {event.isPublished ? "Publicado" : "Rascunho"}
                </Badge>
              </span>
              <span>{preview ? (preview.ok ? `${preview.photos.length} fotos` : "Erro Drive") : "Sem link"}</span>
              <div className="flex justify-end gap-2">
                <form action={toggleEventPublishedAction.bind(null, event.id)}>
                  <Button size="sm" variant="secondary">{event.isPublished ? "Ocultar" : "Publicar"}</Button>
                </form>
                <a href={publicUrl} target="_blank" rel="noreferrer">
                  <Button size="icon" variant="ghost" aria-label="Pré-visualizar"><Eye className="size-4" /></Button>
                </a>
                <CopyLinkButton url={publicUrl} />
                <Link href={`/admin/eventos/${event.id}/editar`}>
                  <Button size="icon" variant="ghost" aria-label="Editar"><Pencil className="size-4" /></Button>
                </Link>
                <form action={deleteEventAction.bind(null, event.id)}>
                  <Button size="icon" variant="ghost" aria-label="Apagar"><Trash2 className="size-4 text-red-600" /></Button>
                </form>
              </div>
            </div>
          ))}
      </div>
    </div>
  );
}
