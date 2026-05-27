import { Camera } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { auth, signIn } from "@/lib/auth";
import { redirect } from "next/navigation";
import { loginAction } from "../actions";

export const dynamic = "force-dynamic";

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const session = await auth();
  if (session?.user) redirect("/admin");
  const { error } = await searchParams;

  return (
    <div className="mx-auto grid min-h-[72vh] max-w-md place-items-center">
      <div className="w-full rounded-lg border border-zinc-200 bg-white p-6 shadow-sm">
        <div className="mb-6">
          <span className="mb-4 grid size-11 place-items-center rounded-md bg-zinc-950 text-white">
            <Camera className="size-6" />
          </span>
          <h1 className="text-2xl font-black">Entrar no admin</h1>
          <p className="mt-1 text-sm text-zinc-500">Usa a conta autorizada para gerir eventos.</p>
        </div>
        {error ? <p className="mb-4 rounded-md bg-red-50 p-3 text-sm text-red-700">Credenciais inválidas.</p> : null}
        <form action={loginAction} className="grid gap-4">
          <div className="grid gap-2">
            <Label htmlFor="email">Email</Label>
            <Input id="email" name="email" type="email" required />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="password">Password</Label>
            <Input id="password" name="password" type="password" required />
          </div>
          <Button type="submit" className="w-full">Entrar</Button>
        </form>
        {process.env.GOOGLE_CLIENT_ID ? (
          <form
            action={async () => {
              "use server";
              await signIn("google", { redirectTo: "/admin" });
            }}
            className="mt-3"
          >
            <Button type="submit" variant="secondary" className="w-full">Entrar com Google</Button>
          </form>
        ) : null}
      </div>
    </div>
  );
}
