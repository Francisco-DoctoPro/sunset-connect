import "server-only";
import { getSupabaseAdmin } from "@/lib/supabase/admin";
import { STORAGE_BUCKET } from "@/lib/pitch-night/application";

// Read/write helpers for the private review dashboard. Every caller must have
// passed requireAdmin() first: these use the service role and bypass RLS.

export const STATUSES = [
  "New Application",
  "Under Review",
  "Shortlisted",
  "Selected",
  "Waitlisted",
  "Rejected",
] as const;
export type Status = (typeof STATUSES)[number];

export const STATUS_LABELS: Record<Status, string> = {
  "New Application": "Nueva",
  "Under Review": "En revisión",
  Shortlisted: "Preseleccionada",
  Selected: "Seleccionada",
  Waitlisted: "Lista de espera",
  Rejected: "Rechazada",
};

export const STATUS_STYLES: Record<Status, string> = {
  "New Application": "bg-brand-cobalt text-white",
  "Under Review": "bg-brand-yellow text-brand-midnight",
  Shortlisted: "bg-brand-cyan text-brand-midnight",
  Selected: "bg-brand-green text-brand-midnight",
  Waitlisted: "bg-brand-orange text-brand-midnight",
  Rejected: "bg-brand-midnight/15 text-brand-midnight/70",
};

// Mirrors public.pitch_night_rubric (and the column checks in the migration).
export const RUBRIC = [
  { column: "score_innovation", label: "Innovación y diferenciación", max: 20 },
  { column: "score_problem_solution", label: "Problema y solución", max: 15 },
  { column: "score_traction", label: "Tracción y validación", max: 15 },
  { column: "score_business_model", label: "Modelo de negocio", max: 10 },
  { column: "score_growth_potential", label: "Potencial de crecimiento", max: 15 },
  { column: "score_founder_team", label: "Calidad del founder y equipo", max: 10 },
  { column: "score_audience_value", label: "Valor para la audiencia de Sunset Connect", max: 10 },
  { column: "score_pitch_quality", label: "Claridad y calidad del pitch", max: 5 },
] as const;
export type ScoreColumn = (typeof RUBRIC)[number]["column"];
export const MAX_SCORE = RUBRIC.reduce((sum, r) => sum + r.max, 0);

export type Application = {
  id: string;
  submission_id: string;
  founder_name: string;
  founder_email: string;
  phone: string;
  linkedin_url: string;
  founder_role: string;
  location: string;
  company_name: string;
  website: string | null;
  company_linkedin: string | null;
  industry: string[];
  founded_year: number;
  operating_markets: string;
  team_size: string;
  problem: string;
  solution: string;
  target_customer: string;
  differentiation: string;
  business_model: string;
  stage: string;
  customer_status: string;
  customer_count: number;
  monthly_revenue_range: string | null;
  funding_stage: string;
  achievements: string;
  needs: string[];
  expected_value: string;
  reason_to_pitch: string | null;
  main_message: string | null;
  desired_connections: string | null;
  pitch_deck_path: string | null;
  company_logo_path: string;
  founder_photo_path: string;
  pitch_video_url: string | null;
  can_attend: boolean;
  representative: string;
  additional_notes: string | null;
  marketing_consent: boolean;
  consent_version: string;
  status: Status;
  internal_score: number;
  internal_notes: string | null;
  decision_reason: string | null;
  reviewed_at: string | null;
  created_at: string;
} & Record<ScoreColumn, number | null>;

const LIST_COLUMNS =
  "id, founder_name, founder_email, company_name, industry, stage, customer_status, funding_stage, can_attend, company_logo_path, pitch_deck_path, status, internal_score, created_at";

export type ApplicationRow = Pick<
  Application,
  | "id"
  | "founder_name"
  | "founder_email"
  | "company_name"
  | "industry"
  | "stage"
  | "customer_status"
  | "funding_stage"
  | "can_attend"
  | "company_logo_path"
  | "pitch_deck_path"
  | "status"
  | "internal_score"
  | "created_at"
>;

function db() {
  const supabase = getSupabaseAdmin();
  if (!supabase) throw new Error("Supabase is not configured");
  return supabase;
}

export async function listApplications(): Promise<ApplicationRow[]> {
  const { data, error } = await db()
    .from("pitch_night_applications")
    .select(LIST_COLUMNS)
    .order("created_at", { ascending: false });
  if (error) throw new Error(error.message);
  return (data ?? []) as ApplicationRow[];
}

export async function allApplications(): Promise<Application[]> {
  const { data, error } = await db()
    .from("pitch_night_applications")
    .select("*")
    .order("created_at", { ascending: false });
  if (error) throw new Error(error.message);
  return (data ?? []) as Application[];
}

export async function getApplication(id: string): Promise<Application | null> {
  const { data, error } = await db()
    .from("pitch_night_applications")
    .select("*")
    .eq("id", id)
    .maybeSingle();
  if (error) throw new Error(error.message);
  return data as Application | null;
}

export type ReviewUpdate = {
  status: Status;
  internal_notes: string | null;
  decision_reason: string | null;
} & Record<ScoreColumn, number | null>;

export async function updateApplicationReview(id: string, update: ReviewUpdate) {
  const { error } = await db().from("pitch_night_applications").update(update).eq("id", id);
  if (error) throw new Error(error.message);
}

// Short-lived links to files in the private bucket. Missing paths map to null.
export async function signedUrls(paths: (string | null)[], expiresIn = 60 * 60) {
  const wanted = [...new Set(paths.filter((p): p is string => Boolean(p)))];
  const urls = new Map<string, string>();
  if (wanted.length === 0) return urls;
  const { data, error } = await db().storage.from(STORAGE_BUCKET).createSignedUrls(wanted, expiresIn);
  if (error) return urls;
  for (const item of data ?? []) {
    if (item.path && item.signedUrl) urls.set(item.path, item.signedUrl);
  }
  return urls;
}

export async function signedDownloadUrl(path: string, filename: string) {
  const { data } = await db()
    .storage.from(STORAGE_BUCKET)
    .createSignedUrl(path, 60 * 60, { download: filename });
  return data?.signedUrl ?? null;
}
