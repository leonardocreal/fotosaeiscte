import { EventForm } from "@/components/admin/event-form";
import { requireAdmin } from "@/lib/auth";
import { createEventAction } from "../../actions";

export default async function NewEventPage() {
  await requireAdmin();
  return (
    <div className="mx-auto grid max-w-3xl gap-5">
      <div>
        <h1 className="text-3xl font-black">Novo evento</h1>
        <p className="mt-1 text-zinc-500">Cria uma galeria reutilizável ligada a uma pasta pública do Google Drive.</p>
      </div>
      <EventForm action={createEventAction} />
    </div>
  );
}
