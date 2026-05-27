"use client";

import { useActionState, useState } from "react";
import Link from "next/link";
import { CalendarDays, Images, Mail, X } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { subscribeForPhotosAction } from "@/app/actions";
import { formatDate } from "@/lib/utils";

type EventCardProps = {
  event: {
    id: string;
    name: string;
    slug: string;
    description: string | null;
    date: Date;
    coverImageUrl: string | null;
    googleDriveFolderId: string | null;
    isFeatured: boolean;
    buttonText: string;
  };
};

export function EventCard({ event }: EventCardProps) {
  const hasPhotos = Boolean(event.googleDriveFolderId);
  const [open, setOpen] = useState(false);
  const [state, formAction, pending] = useActionState(subscribeForPhotosAction, null);
  const content = (
    <div className="relative aspect-[4/5] bg-zinc-900">
      {event.coverImageUrl ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={event.coverImageUrl}
          alt=""
          className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
        />
      ) : (
        <div className="grid h-full place-items-center bg-gradient-to-br from-fuchsia-600 via-zinc-950 to-cyan-500">
          <Images className="size-14 text-white" />
        </div>
      )}
      <div className="absolute inset-0 bg-gradient-to-t from-black via-black/35 to-transparent" />
      <div className="absolute inset-x-0 bottom-0 grid gap-4 p-5">
        <div className="flex items-center justify-between gap-3">
          <p className="flex items-center gap-2 text-sm font-semibold text-white/80">
            <CalendarDays className="size-4 text-cyan-300" />
            {formatDate(event.date)}
          </p>
          {event.isFeatured ? <Badge className="bg-lime-300 text-zinc-950">Destaque</Badge> : null}
        </div>
        <div>
          <h2 className="text-2xl font-black leading-tight text-white">{event.name}</h2>
          {event.description ? <p className="mt-2 line-clamp-2 text-sm text-white/75">{event.description}</p> : null}
        </div>
        <span className="inline-flex h-10 w-full items-center justify-center rounded-md bg-white px-4 text-sm font-semibold text-zinc-950 transition group-hover:bg-cyan-200">
          {hasPhotos ? "Ver fotos" : "Avisa-me quando disponíveis"}
        </span>
      </div>
    </div>
  );

  return (
    <>
      {hasPhotos ? (
        <Link
          href={`/eventos/${event.slug}`}
          className="group relative block overflow-hidden rounded-lg border border-white/10 bg-zinc-900 shadow-xl shadow-black/30"
        >
          {content}
        </Link>
      ) : (
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="group relative block overflow-hidden rounded-lg border border-white/10 bg-zinc-900 text-left shadow-xl shadow-black/30"
        >
          {content}
        </button>
      )}

      {open ? (
        <div className="fixed inset-0 z-50 grid place-items-center bg-black/80 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md overflow-hidden rounded-lg border border-white/10 bg-[#101018] text-white shadow-2xl">
            <div className="relative aspect-[16/9] bg-zinc-900">
              {event.coverImageUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={event.coverImageUrl} alt="" className="h-full w-full object-cover opacity-75" />
              ) : null}
              <div className="absolute inset-0 bg-gradient-to-t from-[#101018] to-transparent" />
              <Button
                size="icon"
                variant="secondary"
                aria-label="Fechar"
                className="absolute right-3 top-3 bg-white/10 text-white ring-white/15 hover:bg-white/20"
                onClick={() => setOpen(false)}
              >
                <X className="size-4" />
              </Button>
            </div>
            <div className="grid gap-4 p-5">
              <div>
                <p className="flex items-center gap-2 text-sm font-semibold text-cyan-200">
                  <Mail className="size-4" />
                  Fotos ainda não disponíveis
                </p>
                <h3 className="mt-2 text-2xl font-black">{event.name}</h3>
                <p className="mt-2 text-sm text-white/65">
                  Deixa o teu email e avisamos-te assim que as fotos forem publicadas.
                </p>
              </div>
              <form action={formAction} className="grid gap-3">
                <input type="hidden" name="eventId" value={event.id} />
                <Input
                  name="email"
                  type="email"
                  placeholder="teu.email@exemplo.com"
                  className="text-zinc-950"
                  required
                />
                <Button type="submit" disabled={pending} className="bg-white text-zinc-950 hover:bg-cyan-200">
                  {pending ? "A guardar..." : "Avisar-me"}
                </Button>
              </form>
              {state?.message ? (
                <p className={state.ok ? "text-sm text-lime-300" : "text-sm text-red-300"}>{state.message}</p>
              ) : null}
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
