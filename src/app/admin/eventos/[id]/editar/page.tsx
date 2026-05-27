import { notFound } from "next/navigation";
import { EventForm } from "@/components/admin/event-form";
import { Button } from "@/components/ui/button";
import { requireAdmin } from "@/lib/auth";
import { fetchDrivePhotos } from "@/lib/drive";
import { prisma } from "@/lib/prisma";
import { updateEventAction } from "../../../actions";

export const dynamic = "force-dynamic";

export default async function EditEventPage({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin();
  const { id } = await params;
  const event = await prisma.event.findUnique({ where: { id } });
  if (!event) notFound();
  const preview = event.googleDriveFolderId
    ? await fetchDrivePhotos(event.googleDriveFolderId, event.photoSortOrder)
    : null;

  return (
    <div className="mx-auto grid max-w-3xl gap-5">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black">Editar evento</h1>
          <p className="mt-1 text-zinc-500">{event.name}</p>
        </div>
        <a href={`/eventos/${event.slug}`} target="_blank" rel="noreferrer">
          <Button variant="secondary">Pré-visualizar evento</Button>
        </a>
      </div>
      <div className="rounded-lg border border-zinc-200 bg-white p-4 text-sm shadow-sm">
        {preview
          ? preview.ok
            ? `Preview Google Drive: ${preview.photos.length} fotografias encontradas.`
            : `Preview Google Drive: ${preview.message}`
          : "Sem pasta Google Drive. A homepage irá mostrar o botão de aviso por email."}
      </div>
      <EventForm action={updateEventAction.bind(null, event.id)} event={event} />
    </div>
  );
}
