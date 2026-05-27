import Link from "next/link";
import { ArrowLeft, CalendarDays } from "lucide-react";
import { notFound } from "next/navigation";
import { Button } from "@/components/ui/button";
import { LightboxGallery } from "@/components/gallery/lightbox-gallery";
import { fetchDrivePhotos } from "@/lib/drive";
import { prisma } from "@/lib/prisma";
import { formatDate } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function EventPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const event = await prisma.event.findFirst({ where: { slug, isPublished: true } });
  if (!event) notFound();

  const result = event.googleDriveFolderId
    ? await fetchDrivePhotos(event.googleDriveFolderId, event.photoSortOrder)
    : null;
  const bannerImage = event.galleryBannerImageUrl ?? event.coverImageUrl;

  return (
    <main className="min-h-screen bg-[#06060a] text-white">
      <section className="mx-auto flex w-full max-w-7xl flex-col gap-4 px-3 py-4 sm:px-5 lg:px-6">
        <div className="flex items-center justify-between">
          <Link href="/">
            <Button variant="secondary" className="bg-white/10 text-white ring-white/15 hover:bg-white/15">
              <ArrowLeft className="size-4" />
              Eventos
            </Button>
          </Link>
        </div>

        <header className="overflow-hidden rounded-lg border border-white/10 bg-zinc-950 text-white shadow-2xl shadow-black/30">
          <div className="relative min-h-[42vh] p-5 sm:p-8">
            {bannerImage ? (
              <>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={bannerImage} alt="" className="absolute inset-0 h-full w-full object-cover opacity-70" />
                <div className="absolute inset-0 bg-gradient-to-t from-black via-black/45 to-black/10" />
                <div className="absolute inset-0 bg-[linear-gradient(120deg,rgba(236,72,153,0.28),transparent_36%),linear-gradient(300deg,rgba(34,211,238,0.22),transparent_42%)]" />
              </>
            ) : (
              <div className="absolute inset-0 bg-gradient-to-br from-fuchsia-700 via-zinc-950 to-cyan-500" />
            )}
            <div className="relative flex min-h-[34vh] flex-col justify-end">
              <p className="mb-3 flex items-center gap-2 text-sm font-semibold text-white/80">
                <CalendarDays className="size-4 text-cyan-300" />
                {formatDate(event.date)}
              </p>
              <h1 className="max-w-4xl text-5xl font-black tracking-normal sm:text-7xl">{event.name}</h1>
              {event.description ? <p className="mt-4 max-w-2xl text-white/75">{event.description}</p> : null}
            </div>
          </div>
        </header>

        {!result ? (
          <div className="rounded-lg border border-dashed border-white/20 bg-white/5 p-10 text-center">
            <h2 className="text-xl font-bold">As fotos ainda não estão disponíveis.</h2>
            <p className="mt-2 text-white/60">Volta à lista de eventos para pedir aviso por email.</p>
          </div>
        ) : !result.ok ? (
          <div className="rounded-lg border border-amber-300/30 bg-amber-300/10 p-5 text-amber-100">{result.message}</div>
        ) : result.photos.length ? (
          <LightboxGallery photos={result.photos} />
        ) : (
          <div className="rounded-lg border border-dashed border-white/20 bg-white/5 p-10 text-center">
            <h2 className="text-xl font-bold">Ainda não há fotos neste evento.</h2>
            <p className="mt-2 text-white/60">Confirma novamente mais tarde.</p>
          </div>
        )}
      </section>
    </main>
  );
}
