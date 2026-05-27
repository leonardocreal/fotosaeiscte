import Link from "next/link";
import { CalendarDays, Eye, Images, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  await requireAdmin();
  const [events, published, users] = await Promise.all([
    prisma.event.count(),
    prisma.event.count({ where: { isPublished: true } }),
    prisma.user.count(),
  ]);

  return (
    <div className="grid gap-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black">Painel admin</h1>
          <p className="mt-1 text-zinc-500">Gerir eventos, galerias Google Drive e administradores.</p>
        </div>
        <Link href="/admin/eventos/novo">
          <Button>Novo evento</Button>
        </Link>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader><CardTitle className="flex items-center gap-2"><CalendarDays className="size-5" />Eventos</CardTitle></CardHeader>
          <CardContent className="text-4xl font-black">{events}</CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle className="flex items-center gap-2"><Eye className="size-5" />Publicados</CardTitle></CardHeader>
          <CardContent className="text-4xl font-black">{published}</CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle className="flex items-center gap-2"><Users className="size-5" />Admins</CardTitle></CardHeader>
          <CardContent className="text-4xl font-black">{users}</CardContent>
        </Card>
      </div>

      <div className="rounded-lg bg-zinc-950 p-6 text-white">
        <Images className="mb-8 size-10" />
        <h2 className="text-2xl font-black">Fluxo recomendado</h2>
        <p className="mt-2 max-w-2xl text-white/70">
          Cria um evento, cola o link público da pasta Google Drive, usa a pré-visualização para validar as fotos e publica quando estiver pronto.
        </p>
      </div>
    </div>
  );
}
