import { EventCard } from "@/components/event-card";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function Home() {
  const events = await prisma.event.findMany({
    where: { isPublished: true },
    orderBy: [{ isFeatured: "desc" }, { date: "desc" }],
  });

  return (
    <main className="relative isolate min-h-screen overflow-hidden bg-[#06060a] text-white">
      <div className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(circle_at_12%_8%,rgba(236,72,153,0.36),transparent_28%),radial-gradient(circle_at_88%_2%,rgba(34,211,238,0.28),transparent_30%),radial-gradient(circle_at_50%_70%,rgba(163,230,53,0.12),transparent_28%),linear-gradient(180deg,#090911_0%,#06060a_62%,#030305_100%)]" />
      <div className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-px bg-gradient-to-r from-transparent via-cyan-300/60 to-transparent" />

      <section className="relative z-10 mx-auto flex w-full max-w-7xl flex-col gap-8 px-4 py-6 sm:px-6 lg:px-8">
        <header className="relative min-h-[42vh] overflow-hidden rounded-lg border border-white/10 bg-black/35 p-5 shadow-2xl shadow-fuchsia-950/25 backdrop-blur-sm sm:p-8">
          <div className="absolute inset-0 bg-[linear-gradient(120deg,rgba(236,72,153,0.18),transparent_36%),linear-gradient(300deg,rgba(34,211,238,0.16),transparent_42%)]" />
          <div className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#06060a] to-transparent" />
          <div className="relative flex h-full min-h-[34vh] items-center">
            <div className="flex flex-col items-start gap-5 sm:flex-row sm:items-center sm:gap-8">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/aeiscte-logo-white.png" alt="AEISCTE" className="h-auto w-36 shrink-0 object-contain sm:w-52" />
              <h1 className="max-w-4xl text-5xl font-black tracking-normal sm:text-7xl lg:text-8xl">
                As tuas fotos, já disponíveis
              </h1>
            </div>
          </div>
        </header>

        {events.length ? (
          <div className="relative grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {events.map((event) => (
              <EventCard key={event.id} event={event} />
            ))}
          </div>
        ) : (
          <div className="relative rounded-lg border border-dashed border-white/20 bg-white/5 p-10 text-center">
            <h2 className="text-xl font-bold">Ainda não há eventos publicados.</h2>
            <p className="mt-2 text-white/60">Assim que um admin publicar um evento, ele aparece aqui.</p>
          </div>
        )}
      </section>
    </main>
  );
}
