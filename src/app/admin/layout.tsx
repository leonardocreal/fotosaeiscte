import Link from "next/link";
import { LogOut, Shield, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { auth } from "@/lib/auth";
import { logoutAction } from "./actions";

export const dynamic = "force-dynamic";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const session = await auth();

  return (
    <main className="min-h-screen bg-zinc-50 text-zinc-950">
      <header className="sticky top-0 z-20 border-b border-zinc-200 bg-white/90 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">
          <Link href="/admin" className="flex items-center gap-2 font-black">
            <span className="grid size-9 place-items-center rounded-md bg-zinc-950 text-white">
              <Shield className="size-5" />
            </span>
            Admin
          </Link>
          {session?.user ? (
            <nav className="flex items-center gap-2">
              <Link href="/admin/eventos">
                <Button variant="ghost" size="sm">Eventos</Button>
              </Link>
              <Link href="/admin/users">
                <Button variant="ghost" size="sm">
                  <Users className="size-4" />
                  Admins
                </Button>
              </Link>
              <form action={logoutAction}>
                <Button variant="secondary" size="sm">
                  <LogOut className="size-4" />
                  Sair
                </Button>
              </form>
            </nav>
          ) : null}
        </div>
      </header>
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">{children}</div>
    </main>
  );
}
