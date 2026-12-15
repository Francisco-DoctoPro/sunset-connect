import { requireAdmin } from "@/lib/admin/session";
import { allApplications, RUBRIC, STATUS_LABELS } from "@/lib/admin/applications";
import { optionLabel } from "@/lib/pitch-night/application";
import { buildXlsx, type Cell, type Column } from "@/lib/admin/xlsx";
import { formatDateTime } from "../format";

export async function GET(request: Request) {
  await requireAdmin();
  const apps = await allApplications();
  const origin = new URL(request.url).origin;
  const yesNo = (v: boolean) => (v ? "Sí" : "No");
  const list = (values: string[]) => values.map(optionLabel).join(", ");

  const fields: [Column, (a: (typeof apps)[number]) => Cell][] = [
    [{ header: "Fecha", width: 20 }, (a) => formatDateTime(a.created_at)],
    [{ header: "Estado", width: 16 }, (a) => STATUS_LABELS[a.status]],
    [{ header: "Puntaje", width: 10 }, (a) => a.internal_score || null],
    [{ header: "Empresa", width: 24 }, (a) => a.company_name],
    [{ header: "Founder", width: 24 }, (a) => a.founder_name],
    [{ header: "Cargo", width: 18 }, (a) => a.founder_role],
    [{ header: "Correo", width: 28 }, (a) => a.founder_email],
    [{ header: "Teléfono", width: 16 }, (a) => a.phone],
    [{ header: "LinkedIn", width: 30 }, (a) => a.linkedin_url],
    [{ header: "Ubicación", width: 18 }, (a) => a.location],
    [{ header: "Sitio web", width: 28 }, (a) => a.website],
    [{ header: "LinkedIn empresa", width: 30 }, (a) => a.company_linkedin],
    [{ header: "Industria", width: 28 }, (a) => list(a.industry)],
    [{ header: "Año de fundación", width: 10 }, (a) => a.founded_year],
    [{ header: "Mercados", width: 22 }, (a) => a.operating_markets],
    [{ header: "Equipo", width: 12 }, (a) => optionLabel(a.team_size)],
    [{ header: "Etapa", width: 18 }, (a) => optionLabel(a.stage)],
    [{ header: "Problema", width: 50 }, (a) => a.problem],
    [{ header: "Solución", width: 50 }, (a) => a.solution],
    [{ header: "Cliente objetivo", width: 40 }, (a) => a.target_customer],
    [{ header: "Diferenciación", width: 50 }, (a) => a.differentiation],
    [{ header: "Modelo de negocio", width: 40 }, (a) => a.business_model],
    [{ header: "Clientes", width: 20 }, (a) => optionLabel(a.customer_status)],
    [{ header: "Número de clientes", width: 10 }, (a) => a.customer_count],
    [{ header: "Ingresos mensuales", width: 18 }, (a) => (a.monthly_revenue_range ? optionLabel(a.monthly_revenue_range) : null)],
    [{ header: "Inversión recibida", width: 18 }, (a) => optionLabel(a.funding_stage)],
    [{ header: "Logros", width: 50 }, (a) => a.achievements],
    [{ header: "Qué buscan", width: 30 }, (a) => list(a.needs)],
    [{ header: "Valor que esperan", width: 40 }, (a) => a.expected_value],
    [{ header: "Puede asistir", width: 10 }, (a) => yesNo(a.can_attend)],
    [{ header: "Quién presenta", width: 22 }, (a) => a.representative],
    [{ header: "Video", width: 30 }, (a) => a.pitch_video_url],
    [{ header: "Tiene pitch deck", width: 10 }, (a) => yesNo(Boolean(a.pitch_deck_path))],
    [{ header: "Notas del founder", width: 40 }, (a) => a.additional_notes],
    [{ header: "Autoriza difusión", width: 10 }, (a) => yesNo(a.marketing_consent)],
    ...RUBRIC.map(
      (r) => [{ header: `${r.label} (/${r.max})`, width: 14 }, (a) => a[r.column]] as [Column, (a: (typeof apps)[number]) => Cell],
    ),
    [{ header: "Notas internas", width: 40 }, (a) => a.internal_notes],
    [{ header: "Motivo de la decisión", width: 30 }, (a) => a.decision_reason],
    [{ header: "Ver en el panel", width: 40 }, (a) => `${origin}/admin/pitch-night/${a.id}`],
  ];

  const file = buildXlsx(
    "Aplicaciones",
    fields.map(([column]) => column),
    apps.map((a) => fields.map(([, value]) => value(a))),
  );
  const today = new Date().toISOString().slice(0, 10);

  return new Response(file, {
    headers: {
      "Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "Content-Disposition": `attachment; filename="pitch-night-aplicaciones-${today}.xlsx"`,
      "Cache-Control": "private, no-store",
    },
  });
}
