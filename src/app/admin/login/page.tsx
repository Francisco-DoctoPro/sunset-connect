import { redirect } from "next/navigation";
import { connection } from "next/server";
import { adminConfigured, isAdmin } from "@/lib/admin/session";
import { LoginForm } from "./LoginForm";

export default async function LoginPage() {
  // ADMIN_PASSWORD must be read per request: without this the page could be
  // prerendered at build time and keep showing "not configured".
  await connection();
  if (await isAdmin()) redirect("/admin/pitch-night");

  return (
    <main className="flex min-h-screen items-center justify-center px-6">
      <div className="w-full max-w-sm">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-brand-midnight/50">Sunset Connect</p>
        <h1 className="mt-2 font-serif text-4xl">Panel privado</h1>
        <p className="mt-2 text-sm text-brand-midnight/60">Aplicaciones de Pitch Night. Solo para el equipo.</p>
        {adminConfigured() ? (
          <LoginForm />
        ) : (
          <p className="mt-8 rounded-xl border border-brand-midnight/10 bg-white p-4 text-sm">
            El acceso aún no está configurado. Agrega la variable <code>ADMIN_PASSWORD</code> (mínimo 12
            caracteres) en Vercel y vuelve a desplegar.
          </p>
        )}
      </div>
    </main>
  );
}
