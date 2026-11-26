"use server";

import { createHmac } from "node:crypto";
import { headers } from "next/headers";
import { z } from "zod";
import { getSupabaseAdmin } from "@/lib/supabase/admin";
import { pitchNight } from "@/data/pitchNight";
import {
  applicationSchema,
  allowedMimeTypes,
  CONSENT_VERSION,
  FILE_KINDS,
  FILE_RULES,
  fileError,
  MIN_FILL_MS,
  STORAGE_BUCKET,
  storagePath,
  type FileKind,
} from "@/lib/pitch-night/application";

type Guard = { submissionId: string; startedAt: number; website2: string };

export type ActionError =
  | "closed"
  | "unavailable"
  | "invalid"
  | "spam"
  | "rate_limited"
  | "duplicate"
  | "files"
  | "server";

export type ActionFailure = { ok: false; error: ActionError; fieldErrors?: Record<string, string> };

const uuid = z.uuid();
const MAX_APPLICATIONS_PER_HOUR = 5;

// Honeypot + timing + id checks shared by both actions. Bots that fill the hidden
// field or submit instantly get a generic failure.
function checkGuard(guard: Guard): ActionError | null {
  if (!pitchNight.applicationsOpen) return "closed";
  if (!uuid.safeParse(guard.submissionId).success) return "invalid";
  if (guard.website2) return "spam";
  if (!Number.isFinite(guard.startedAt) || Date.now() - guard.startedAt < MIN_FILL_MS) return "spam";
  return null;
}

async function clientIpHash() {
  const h = await headers();
  const ip = h.get("x-forwarded-for")?.split(",")[0]?.trim() || h.get("x-real-ip") || "";
  if (!ip) return null;
  return createHmac("sha256", process.env.SUPABASE_SERVICE_ROLE_KEY ?? "").update(ip).digest("hex");
}

// The unique index on (lower(email), lower(company)) is the real guarantee; this
// earlier check just avoids uploading files for an application that will be rejected.
async function alreadyApplied(guard: Guard, identity: { founderEmail: unknown; companyName: unknown }) {
  const supabase = getSupabaseAdmin()!;
  const email = String(identity.founderEmail ?? "").trim().toLowerCase();
  const company = String(identity.companyName ?? "").trim();
  if (!email || !company) return false;
  const { data, error } = await supabase
    .from("pitch_night_applications")
    .select("submission_id")
    .eq("founder_email", email)
    .ilike("company_name", company.replace(/[\\%_]/g, (c) => `\\${c}`))
    .limit(1);
  // A retry of this same submission is not a duplicate.
  return !error && !!data?.length && data[0].submission_id !== guard.submissionId;
}

type UploadRequest = { kind: FileKind; name: string; size: number };
export type UploadTarget = { kind: FileKind; path: string; signedUrl: string };

export async function prepareUploads(
  guard: Guard,
  identity: { founderEmail: string; companyName: string },
  files: UploadRequest[],
): Promise<{ ok: true; targets: UploadTarget[] } | ActionFailure> {
  const guardError = checkGuard(guard);
  if (guardError) return { ok: false, error: guardError };

  const supabase = getSupabaseAdmin();
  if (!supabase) return { ok: false, error: "unavailable" };

  const fieldErrors: Record<string, string> = {};
  const seen = new Set<FileKind>();
  for (const file of files) {
    if (!FILE_KINDS.includes(file.kind) || seen.has(file.kind)) return { ok: false, error: "invalid" };
    seen.add(file.kind);
    const message = fileError(file.kind, { name: String(file.name), size: Number(file.size) });
    if (message) fieldErrors[file.kind] = message;
  }
  if (Object.keys(fieldErrors).length) return { ok: false, error: "files", fieldErrors };

  if (await alreadyApplied(guard, identity)) return { ok: false, error: "duplicate" };

  const targets: UploadTarget[] = [];
  for (const file of files) {
    const path = storagePath(guard.submissionId, file.kind, file.name);
    const { data, error } = await supabase.storage
      .from(STORAGE_BUCKET)
      .createSignedUploadUrl(path, { upsert: true });
    if (error || !data) {
      console.error("pitch-night: signed upload url failed", error?.message);
      return { ok: false, error: "server" };
    }
    targets.push({ kind: file.kind, path, signedUrl: data.signedUrl });
  }
  return { ok: true, targets };
}

// Confirms an uploaded object exists in this submission's folder and matches the
// rules for its kind. The bucket enforces the global limits; this enforces per-kind ones.
async function verifyUpload(submissionId: string, kind: FileKind, path: unknown) {
  const supabase = getSupabaseAdmin()!;
  if (typeof path !== "string" || !path.startsWith(`${submissionId}/${kind}.`)) return false;
  const ext = path.slice(path.lastIndexOf(".") + 1);
  if (storagePath(submissionId, kind, `file.${ext}`) !== path) return false;
  if (fileError(kind, { name: path, size: 1 })) return false;

  const { data, error } = await supabase.storage.from(STORAGE_BUCKET).info(path);
  if (error || !data) return false;
  const info = data as unknown as Record<string, unknown>;
  const size = Number(info.size);
  const contentType = String(info.contentType ?? info.content_type ?? "");
  return size > 0 && size <= FILE_RULES[kind].maxBytes && allowedMimeTypes(kind).includes(contentType);
}

export async function submitApplication(
  guard: Guard,
  values: unknown,
  filePaths: Partial<Record<FileKind, string>>,
): Promise<{ ok: true } | ActionFailure> {
  const guardError = checkGuard(guard);
  if (guardError) return { ok: false, error: guardError };

  const parsed = applicationSchema.safeParse(values);
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const key = String(issue.path[0]);
      fieldErrors[key] ??= issue.message;
    }
    return { ok: false, error: "invalid", fieldErrors };
  }

  const supabase = getSupabaseAdmin();
  if (!supabase) return { ok: false, error: "unavailable" };

  const fileErrors: Record<string, string> = {};
  for (const kind of FILE_KINDS) {
    const path = filePaths[kind];
    if (!path) {
      if (FILE_RULES[kind].required) fileErrors[kind] = "Este archivo es obligatorio.";
      continue;
    }
    if (!(await verifyUpload(guard.submissionId, kind, path))) {
      fileErrors[kind] = "No pudimos verificar este archivo. Vuelve a subirlo.";
    }
  }
  if (Object.keys(fileErrors).length) return { ok: false, error: "files", fieldErrors: fileErrors };

  const ipHash = await clientIpHash();
  if (ipHash) {
    const since = new Date(Date.now() - 60 * 60 * 1000).toISOString();
    const { count, error } = await supabase
      .from("pitch_night_applications")
      .select("id", { count: "exact", head: true })
      .eq("ip_hash", ipHash)
      .gte("created_at", since);
    if (!error && (count ?? 0) >= MAX_APPLICATIONS_PER_HOUR) return { ok: false, error: "rate_limited" };
  }

  const a = parsed.data;
  const { error } = await supabase.from("pitch_night_applications").insert({
    submission_id: guard.submissionId,
    founder_name: a.founderName,
    founder_email: a.founderEmail.toLowerCase(),
    phone: a.phone,
    linkedin_url: a.linkedinUrl,
    founder_role: a.founderRole,
    location: a.location,
    company_name: a.companyName,
    website: a.website || null,
    company_linkedin: a.companyLinkedin || null,
    industry: a.industry,
    founded_year: a.foundedYear,
    operating_markets: a.operatingMarkets,
    team_size: a.teamSize,
    problem: a.problem,
    solution: a.solution,
    target_customer: a.targetCustomer,
    differentiation: a.differentiation,
    business_model: a.businessModel,
    stage: a.stage,
    customer_status: a.customerStatus,
    customer_count: a.customerCount,
    monthly_revenue_range: a.monthlyRevenue || null,
    funding_stage: a.fundingStage,
    achievements: a.achievements,
    needs: a.needs,
    expected_value: a.expectedValue,
    reason_to_pitch: a.reasonToPitch,
    main_message: a.mainMessage,
    desired_connections: a.desiredConnections,
    pitch_deck_path: filePaths.pitchDeck ?? null,
    company_logo_path: filePaths.companyLogo,
    founder_photo_path: filePaths.founderPhoto,
    pitch_video_url: a.pitchVideoUrl || null,
    can_attend: a.canAttend === "Yes",
    representative: a.representative,
    additional_notes: a.additionalNotes || null,
    accuracy_consent: a.accuracyConsent,
    privacy_consent: a.privacyConsent,
    contact_consent: a.contactConsent,
    marketing_consent: a.marketingConsent,
    consent_version: CONSENT_VERSION,
    ip_hash: ipHash,
  });

  if (error) {
    if (error.code === "23505") {
      // A retry of a submission that already went through counts as success.
      if (error.message.includes("submission_id")) return { ok: true };
      return { ok: false, error: "duplicate" };
    }
    console.error("pitch-night: insert failed", error.code, error.message);
    return { ok: false, error: "server" };
  }

  return { ok: true };
}
