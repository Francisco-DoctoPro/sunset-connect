import Link from "next/link";
import { requireAdmin } from "@/lib/admin/session";
import {
  listApplications,
  MAX_SCORE,
  signedUrls,
  STATUSES,
  STATUS_LABELS,
  STATUS_STYLES,
  type ApplicationRow,
  type Status,
} from "@/lib/admin/applications";
import { optionLabel } from "@/lib/pitch-night/application";
import { formatDate } from "./format";
import { Logo } from "./ui";

type Search = { estado?: string; q?: string; orden?: string };

const SORTS = {
  recientes: "Más recientes",
  puntaje: "Mayor puntaje",
  nombre: "Empresa (A–Z)",
} as const;
type Sort = keyof typeof SORTS;

function filterRows(rows: ApplicationRow[], status: Status | null, q: string, sort: Sort) {
  const needle = q.trim().toLowerCase();
  const filtered = rows.filter((row) => {
    if (status && row.status !== status) return false;
    if (!needle) return true;
    return [row.company_name, row.founder_name, row.founder_email].some((v) => v.toLowerCase().includes(needle));
  });
  if (sort === "puntaje") filtered.sort((a, b) => b.internal_score - a.internal_score);
  if (sort === "nombre") filtered.sort((a, b) => a.company_name.localeCompare(b.company_name, "es"));
  return filtered;
}

function hrefWith(current: Search, changes: Partial<Search>) {
  const params = new URLSearchParams();
  const merged = { ...current, ...changes };
  for (const [key, value] of Object.entries(merged)) if (value) params.set(key, value);
  const qs = params.toString();
  return qs ? `/admin/pitch-night?${qs}` : "/admin/pitch-night";
}

export default async function ApplicationsPage({ searchParams }: { searchParams: Promise<Search> }) {
  await requireAdmin();
  const search = await searchParams;
  const status = STATUSES.find((s) => s === search.estado) ?? null;
  const sort: Sort = search.orden && search.orden in SORTS ? (search.orden as Sort) : "recientes";
  const q = search.q ?? "";

  const rows = await listApplications();
  const visible = filterRows(rows, status, q, sort);
  const logos = await signedUrls(visible.map((r) => r.company_logo_path));

  const countBy = (s: Status) => rows.filter((r) => r.status === s).length;
  const scored = rows.filter((r) => r.internal_score > 0);
  const stats = [
    { label: "Aplicaciones", value: rows.length },
    { label: "Sin revisar", value: countBy("New Application") },
    { label: "Preseleccionadas", value: countBy("Shortlisted") },
    { label: "Seleccionadas", value: countBy("Selected") },
    { label: "Pueden asistir", value: rows.filter((r) => r.can_attend).length },
    {
      label: "Puntaje promedio",
      value: scored.length
        ? Math.round(scored.reduce((sum, r) => sum + r.internal_score, 0) / scored.length)
        : "—",
      suffix: scored.length ? `/${MAX_SCORE}` : "",
    },
  ];

  return (
    <main className="mx-auto max-w-7xl px-4 py-8 md:px-8 md:py-10">
      <h1 className="font-serif text-4xl md:text-5xl">Aplicaciones</h1>
      <p className="mt-1 text-sm text-brand-midnight/60">
        Startups que aplicaron para presentar. Los datos se actualizan cada vez que abres o recargas esta página.
      </p>

      <dl className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        {stats.map((stat) => (
          <div key={stat.label} className="rounded-2xl border border-brand-midnight/10 bg-white p-4">
            <dt className="text-xs font-medium text-brand-midnight/55">{stat.label}</dt>
            <dd className="mt-1 text-3xl font-semibold tabular-nums">
              {stat.value}
              {stat.suffix && <span className="text-base font-normal text-brand-midnight/40">{stat.suffix}</span>}
            </dd>
          </div>
        ))}
      </dl>

      <nav aria-label="Filtrar por estado" className="mt-8 flex gap-2 overflow-x-auto pb-1">
        <FilterTab href={hrefWith(search, { estado: undefined })} active={!status}>
          Todas <span className="opacity-60">{rows.length}</span>
        </FilterTab>
        {STATUSES.map((s) => (
          <FilterTab key={s} href={hrefWith(search, { estado: s })} active={status === s}>
            {STATUS_LABELS[s]} <span className="opacity-60">{countBy(s)}</span>
          </FilterTab>
        ))}
      </nav>

      <form className="mt-4 flex flex-col gap-2 sm:flex-row" action="/admin/pitch-night">
        {status && <input type="hidden" name="estado" value={status} />}
        <input
          type="search"
          name="q"
          defaultValue={q}
          placeholder="Buscar por empresa, founder o correo"
          className="flex-1 rounded-full border border-brand-midnight/15 bg-white px-5 py-2.5 text-sm outline-none focus:border-brand-cobalt"
        />
        <select
          name="orden"
          defaultValue={sort}
          className="rounded-full border border-brand-midnight/15 bg-white px-4 py-2.5 text-sm outline-none focus:border-brand-cobalt"
        >
          {Object.entries(SORTS).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
        <button
          type="submit"
          className="rounded-full bg-brand-midnight px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-cobalt"
        >
          Aplicar
        </button>
      </form>

      {visible.length === 0 ? (
        <div className="mt-6 rounded-2xl border border-dashed border-brand-midnight/20 p-10 text-center text-brand-midnight/60">
          {rows.length === 0 ? "Todavía no hay aplicaciones." : "Ninguna aplicación coincide con el filtro."}
        </div>
      ) : (
        <ul className="mt-6 space-y-3">
          {visible.map((row) => (
            <li key={row.id}>
              <Link
                href={`/admin/pitch-night/${row.id}`}
                className="grid grid-cols-[3.5rem_1fr_auto] items-center gap-4 rounded-2xl border border-brand-midnight/10 bg-white p-4 transition hover:border-brand-cobalt/40 hover:shadow-md md:grid-cols-[3.5rem_minmax(0,2fr)_minmax(0,2fr)_6rem_9rem]"
              >
                <Logo url={logos.get(row.company_logo_path)} name={row.company_name} />
                <div className="min-w-0">
                  <p className="truncate font-semibold">{row.company_name}</p>
                  <p className="truncate text-sm text-brand-midnight/60">
                    {row.founder_name} · {formatDate(row.created_at)}
                  </p>
                </div>
                <div className="hidden min-w-0 text-sm md:block">
                  <p className="truncate">{row.industry.map(optionLabel).join(", ")}</p>
                  <p className="truncate text-brand-midnight/60">
                    {optionLabel(row.stage)} · {optionLabel(row.customer_status)}
                    {!row.can_attend && " · No puede asistir"}
                  </p>
                </div>
                <p className="hidden text-right tabular-nums md:block">
                  <span className="text-xl font-semibold">{row.internal_score || "—"}</span>
                  {row.internal_score > 0 && <span className="text-sm text-brand-midnight/40">/{MAX_SCORE}</span>}
                </p>
                <span
                  className={`justify-self-end whitespace-nowrap rounded-full px-3 py-1 text-xs font-semibold ${STATUS_STYLES[row.status]}`}
                >
                  {STATUS_LABELS[row.status]}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}

function FilterTab({ href, active, children }: { href: string; active: boolean; children: React.ReactNode }) {
  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className={`whitespace-nowrap rounded-full px-4 py-2 text-sm font-medium transition ${
        active ? "bg-brand-midnight text-white" : "bg-white text-brand-midnight/70 hover:text-brand-midnight"
      }`}
    >
      {children}
    </Link>
  );
}
