import { Trash2 } from "lucide-react";
import { UserRole } from "@prisma/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { requireSuperAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { addAdminAction, removeAdminAction } from "../actions";

export const dynamic = "force-dynamic";

export default async function AdminUsersPage() {
  await requireSuperAdmin();
  const users = await prisma.user.findMany({ orderBy: { createdAt: "asc" } });
  const mainAdminEmail = process.env.ADMIN_EMAIL;

  return (
    <div className="grid gap-6">
      <div>
        <h1 className="text-3xl font-black">Gerir admins</h1>
        <p className="mt-1 text-zinc-500">SUPER_ADMIN pode adicionar e remover administradores.</p>
      </div>

      <form action={addAdminAction} className="grid gap-4 rounded-lg border border-zinc-200 bg-white p-5 shadow-sm md:grid-cols-[1fr_1fr_160px_1fr_auto] md:items-end">
        <div className="grid gap-2">
          <Label htmlFor="email">Email</Label>
          <Input id="email" name="email" type="email" required />
        </div>
        <div className="grid gap-2">
          <Label htmlFor="name">Nome</Label>
          <Input id="name" name="name" />
        </div>
        <div className="grid gap-2">
          <Label htmlFor="role">Role</Label>
          <select id="role" name="role" className="h-10 rounded-md border border-zinc-200 bg-white px-3 text-sm">
            <option value={UserRole.ADMIN}>ADMIN</option>
            <option value={UserRole.SUPER_ADMIN}>SUPER_ADMIN</option>
          </select>
        </div>
        <div className="grid gap-2">
          <Label htmlFor="password">Password opcional</Label>
          <Input id="password" name="password" type="password" />
        </div>
        <Button type="submit">Adicionar</Button>
      </form>

      <div className="overflow-hidden rounded-lg border border-zinc-200 bg-white shadow-sm">
        {users.map((user) => (
          <div key={user.id} className="flex flex-wrap items-center justify-between gap-3 border-b border-zinc-100 px-5 py-4 last:border-0">
            <div>
              <p className="font-semibold">{user.email}</p>
              <p className="text-sm text-zinc-500">{user.name ?? "Sem nome"}</p>
            </div>
            <div className="flex items-center gap-3">
              <Badge>{user.role}</Badge>
              {user.email === mainAdminEmail ? <Badge className="bg-amber-100 text-amber-800">ADMIN_EMAIL</Badge> : null}
              {user.email !== mainAdminEmail ? (
                <form action={removeAdminAction.bind(null, user.id)}>
                  <Button size="icon" variant="ghost" aria-label="Remover admin">
                    <Trash2 className="size-4 text-red-600" />
                  </Button>
                </form>
              ) : null}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
