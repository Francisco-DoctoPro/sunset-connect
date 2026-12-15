import Link from "next/link";
import { logout } from "../actions";

export default function PitchNightAdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <header className="sticky top-0 z-40 border-b border-brand-midnight/10 bg-brand-cream/90 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 md:px-8">
          <Link href="/admin/pitch-night" className="flex items-baseline gap-2">
            <span className="whitespace-nowrap font-serif text-2xl leading-none">Pitch Night</span>
            <span className="hidden text-xs font-semibold uppercase tracking-[0.18em] text-brand-midnight/50 sm:inline">
              Panel privado
            </span>
          </Link>
          <div className="flex items-center gap-2">
            <a
              href="/admin/pitch-night/export"
              download
              className="whitespace-nowrap rounded-full border border-brand-midnight/15 bg-white px-4 py-2 text-sm font-semibold transition hover:border-brand-cobalt hover:text-brand-cobalt"
            >
              <span className="hidden sm:inline">Descargar </span>Excel
            </a>
            <form action={logout}>
              <button
                type="submit"
                className="rounded-full px-3 py-2 text-sm text-brand-midnight/60 transition hover:text-brand-midnight"
              >
                Salir
              </button>
            </form>
          </div>
        </div>
      </header>
      {children}
    </>
  );
}
