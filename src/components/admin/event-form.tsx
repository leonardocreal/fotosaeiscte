import { Event, PhotoSortOrder } from "@prisma/client";
import { Save } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

type EventFormProps = {
  action: (formData: FormData) => Promise<void>;
  event?: Event;
};

export function EventForm({ action, event }: EventFormProps) {
  return (
    <form action={action} className="grid gap-5 rounded-lg border border-zinc-200 bg-white p-5 shadow-sm">
      <div className="grid gap-2">
        <Label htmlFor="name">Nome do evento</Label>
        <Input id="name" name="name" defaultValue={event?.name} required />
      </div>

      <div className="grid gap-2 md:grid-cols-2">
        <div className="grid gap-2">
          <Label htmlFor="slug">Slug</Label>
          <Input id="slug" name="slug" defaultValue={event?.slug} required />
        </div>
        <div className="grid gap-2">
          <Label htmlFor="date">Data</Label>
          <Input
            id="date"
            name="date"
            type="date"
            defaultValue={event?.date.toISOString().slice(0, 10)}
            required
          />
        </div>
      </div>

      <div className="grid gap-2">
        <Label htmlFor="description">Descrição</Label>
        <Textarea id="description" name="description" defaultValue={event?.description ?? ""} />
      </div>

      <div className="grid gap-2 md:grid-cols-2">
        <div className="grid gap-2">
          <Label htmlFor="coverImage">Imagem/capa</Label>
          <input type="hidden" name="existingCoverImageUrl" value={event?.coverImageUrl ?? ""} />
          {event?.coverImageUrl ? (
            <div className="overflow-hidden rounded-md border border-zinc-200 bg-zinc-50">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={event.coverImageUrl} alt="" className="h-36 w-full object-cover" />
            </div>
          ) : null}
          <Input id="coverImage" name="coverImage" type="file" accept="image/jpeg,image/png,image/webp,image/gif" />
          <p className="text-xs text-zinc-500">JPG, PNG, WebP ou GIF.</p>
        </div>
        <div className="grid gap-2">
          <Label htmlFor="galleryBannerImage">Banner da página das fotos</Label>
          <input
            type="hidden"
            name="existingGalleryBannerImageUrl"
            value={event?.galleryBannerImageUrl ?? ""}
          />
          {event?.galleryBannerImageUrl ? (
            <div className="overflow-hidden rounded-md border border-zinc-200 bg-zinc-50">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={event.galleryBannerImageUrl} alt="" className="h-36 w-full object-cover" />
            </div>
          ) : null}
          <Input
            id="galleryBannerImage"
            name="galleryBannerImage"
            type="file"
            accept="image/jpeg,image/png,image/webp,image/gif"
          />
          <p className="text-xs text-zinc-500">Banner usado no topo da galeria. Se vazio, usa a capa.</p>
        </div>
      </div>

      <div className="grid gap-2 md:grid-cols-[2fr_1fr]">
        <div className="grid gap-2">
          <Label htmlFor="googleDriveFolderUrl">Link ou ID da pasta Google Drive</Label>
          <Input
            id="googleDriveFolderUrl"
            name="googleDriveFolderUrl"
            defaultValue={event?.googleDriveFolderUrl ?? event?.googleDriveFolderId ?? ""}
          />
          <p className="text-xs text-zinc-500">Deixa vazio enquanto as fotos ainda não estiverem disponíveis.</p>
        </div>
        <div className="grid gap-2">
          <Label htmlFor="photoSortOrder">Ordem das fotos</Label>
          <select
            id="photoSortOrder"
            name="photoSortOrder"
            defaultValue={event?.photoSortOrder ?? PhotoSortOrder.NAME}
            className="h-10 rounded-md border border-zinc-200 bg-white px-3 text-sm"
          >
            <option value={PhotoSortOrder.NAME}>Nome</option>
            <option value={PhotoSortOrder.CREATED_TIME}>Data de criação</option>
            <option value={PhotoSortOrder.MODIFIED_TIME}>Data de modificação</option>
          </select>
        </div>
      </div>

      <div className="flex items-center gap-5 pb-2">
        <label className="flex items-center gap-2 text-sm font-medium">
          <input name="isPublished" type="checkbox" defaultChecked={event?.isPublished} />
          Publicado
        </label>
        <label className="flex items-center gap-2 text-sm font-medium">
          <input name="isFeatured" type="checkbox" defaultChecked={event?.isFeatured} />
          Destaque
        </label>
      </div>

      <div className="flex justify-end">
        <Button type="submit">
          <Save className="size-4" />
          Guardar
        </Button>
      </div>
    </form>
  );
}
