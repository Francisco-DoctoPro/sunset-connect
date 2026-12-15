import Link from "next/link";
import { notFound } from "next/navigation";
import { z } from "zod";
import { requireAdmin } from "@/lib/admin/session";
import {
  getApplication,
  MAX_SCORE,
  RUBRIC,
  signedDownloadUrl,
  signedUrls,
  STATUSES,
  STATUS_LABELS,
  STATUS_STYLES,
} from "@/lib/admin/applications";
import { optionLabel } from "@/lib/pitch-night/application";
import { formatDateTime } from "../format";
import { ExternalLink, Field, Logo, safeHref, Section } from "../ui";
import { ReviewForm } from "./ReviewForm";

export default async function ApplicationPage({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin();
  const { id } = await params;
  if (!z.uuid().safeParse(id).success) notFound();
  const app = await getApplication(id);
  if (!app) notFound();

  const files = await signedUrls([app.company_logo_path, app.founder_photo_path, app.pitch_deck_path]);
  const deckDownload = app.pitch_deck_path
    ? await signedDownloadUrl(app.pitch_deck_path, `${app.company_name} - pitch deck.pdf`)
    : null;
  const logoUrl = files.get(app.company_logo_path);
  const photoUrl = files.get(app.founder_photo_path);
  const deckUrl = app.pitch_deck_path ? files.get(app.pitch_deck_path) : undefined;
  const phoneDigits = app.phone.replace(/\D/g, "");

  return (
    <main className="mx-auto max-w-7xl px-4 py-8 md:px-8 md:py-10">
      <Link href="/admin/pitch-night" className="text-sm text-brand-midnight/60 hover:text-brand-midnight">
        ← Todas las aplicaciones
      </Link>

      <div className="mt-4 flex flex-wrap items-center gap-4">
        <Logo url={logoUrl} name={app.company_name} size="h-20 w-20" />
        <div className="min-w-0 flex-1">
          <h1 className="font-serif text-4xl md:text-5xl">{app.company_name}</h1>
          <p className="mt-1 text-brand-midnight/60">
            {app.founder_name} · {app.founder_role} · Aplicó el {formatDateTime(app.created_at)}
          </p>
        </div>
        <div className="text-right">
          <span className={`rounded-full px-3 py-1 text-sm font-semibold ${STATUS_STYLES[app.status]}`}>
            {STATUS_LABELS[app.status]}
          </span>
          <p className="mt-2 tabular-nums">
            <span className="text-3xl font-semibold">{app.internal_score || "—"}</span>
            <span className="text-brand-midnight/40">/{MAX_SCORE}</span>
          </p>
        </div>
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-[minmax(0,1fr)_22rem]">
        <div className="space-y-6">
          <Section title="Founder">
            <Field label="Correo">
              <a href={`mailto:${app.founder_email}`} className="text-brand-cobalt hover:underline">
                {app.founder_email}
              </a>
            </Field>
            <Field label="Teléfono">
              {app.phone}
              {phoneDigits.length >= 8 && (
                <>
                  {" · "}
                  <ExternalLink href={`https://wa.me/${phoneDigits}`}>WhatsApp</ExternalLink>
                </>
              )}
            </Field>
            <Field label="LinkedIn">
              <ExternalLink href={safeHref(app.linkedin_url)}>Ver perfil</ExternalLink>
            </Field>
            <Field label="Ubicación">{app.location}</Field>
          </Section>

          <Section title="Empresa">
            <Field label="Sitio web">
              {app.website && <ExternalLink href={safeHref(app.website)}>{app.website}</ExternalLink>}
            </Field>
            <Field label="LinkedIn de la empresa">
              {app.company_linkedin && (
                <ExternalLink href={safeHref(app.company_linkedin)}>Ver página</ExternalLink>
              )}
            </Field>
            <Field label="Industria">{app.industry.map(optionLabel).join(", ")}</Field>
            <Field label="Año de fundación">{app.founded_year}</Field>
            <Field label="Mercados">{app.operating_markets}</Field>
            <Field label="Tamaño del equipo">{optionLabel(app.team_size)}</Field>
          </Section>

          <Section title="Negocio">
            <Field label="Etapa">{optionLabel(app.stage)}</Field>
            <Field label="Cliente objetivo">{app.target_customer}</Field>
            <Field label="Problema" wide>
              {app.problem}
            </Field>
            <Field label="Solución" wide>
              {app.solution}
            </Field>
            <Field label="Diferenciación" wide>
              {app.differentiation}
            </Field>
            <Field label="Modelo de negocio" wide>
              {app.business_model}
            </Field>
          </Section>

          <Section title="Tracción">
            <Field label="Clientes">{optionLabel(app.customer_status)}</Field>
            <Field label="Número de clientes">{app.customer_count.toLocaleString("es-EC")}</Field>
            <Field label="Ingresos mensuales">
              {app.monthly_revenue_range && optionLabel(app.monthly_revenue_range)}
            </Field>
            <Field label="Inversión recibida">{optionLabel(app.funding_stage)}</Field>
            <Field label="Logros" wide>
              {app.achievements}
            </Field>
            <Field label="Qué buscan">{app.needs.map(optionLabel).join(", ")}</Field>
            <Field label="Valor que esperan del evento">{app.expected_value}</Field>
          </Section>

          <Section title="Pitch">
            <Field label="Puede asistir">{app.can_attend ? "Sí" : "No"}</Field>
            <Field label="Quién presenta">{app.representative}</Field>
            <Field label="Video">
              {app.pitch_video_url && <ExternalLink href={safeHref(app.pitch_video_url)}>Ver video</ExternalLink>}
            </Field>
            <Field label="Pitch deck">
              {deckUrl && (
                <>
                  <ExternalLink href={deckUrl}>Abrir</ExternalLink>
                  {deckDownload && (
                    <>
                      {" · "}
                      <a href={deckDownload} className="text-brand-cobalt hover:underline">
                        Descargar
                      </a>
                    </>
                  )}
                </>
              )}
            </Field>
            <Field label="Notas adicionales" wide>
              {app.additional_notes}
            </Field>
            {/* Older applications answered questions the form no longer asks. */}
            {app.reason_to_pitch && (
              <Field label="Por qué quiere presentar" wide>
                {app.reason_to_pitch}
              </Field>
            )}
            {app.main_message && (
              <Field label="Mensaje principal" wide>
                {app.main_message}
              </Field>
            )}
            {app.desired_connections && (
              <Field label="Conexiones que busca" wide>
                {app.desired_connections}
              </Field>
            )}
          </Section>

          <Section title="Autorizaciones">
            <Field label="Mostrar la empresa si es seleccionada">
              {app.marketing_consent ? "Sí, autorizó" : "No autorizó"}
            </Field>
            <Field label="Versión del consentimiento">{app.consent_version}</Field>
          </Section>
        </div>

        <aside className="space-y-6 lg:sticky lg:top-20 lg:max-h-[calc(100vh-6rem)] lg:self-start lg:overflow-y-auto lg:pb-4">
          <section className="rounded-2xl border border-brand-midnight/10 bg-white p-5">
            <h2 className="text-xs font-semibold uppercase tracking-[0.18em] text-brand-midnight/50">Archivos</h2>
            <div className="mt-4 grid grid-cols-2 gap-3">
              <FileTile url={photoUrl} label="Foto del founder" />
              <FileTile url={logoUrl} label="Logo" contain />
            </div>
            <p className="mt-3 text-xs text-brand-midnight/45">
              Los enlaces a archivos caducan en 1 hora. Recarga la página para generar nuevos.
            </p>
          </section>

          <ReviewForm
            id={app.id}
            status={app.status}
            statuses={STATUSES.map((value) => ({ value, label: STATUS_LABELS[value] }))}
            rubric={RUBRIC.map((r) => ({ ...r, value: app[r.column] }))}
            maxScore={MAX_SCORE}
            internalNotes={app.internal_notes ?? ""}
            decisionReason={app.decision_reason ?? ""}
            reviewedAt={app.reviewed_at ? formatDateTime(app.reviewed_at) : null}
          />
        </aside>
      </div>
    </main>
  );
}

function FileTile({ url, label, contain = false }: { url?: string; label: string; contain?: boolean }) {
  if (!url) {
    return (
      <div className="flex aspect-square items-center justify-center rounded-xl bg-brand-midnight/5 text-center text-xs text-brand-midnight/40">
        {label}: no disponible
      </div>
    );
  }
  return (
    <a href={url} target="_blank" rel="noopener noreferrer" className="group block">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={url}
        alt={label}
        className={`aspect-square w-full rounded-xl border border-brand-midnight/10 ${contain ? "object-contain p-2" : "object-cover"}`}
      />
      <span className="mt-1 block text-xs text-brand-midnight/55 group-hover:text-brand-cobalt">{label} ↗</span>
    </a>
  );
}
