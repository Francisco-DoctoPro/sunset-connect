import { z } from "zod";

// Shared by the client form and the server action, so both validate the same rules.
// Option values are stored as-is in Supabase and mirrored in the migration's checks.

export const INDUSTRIES = [
  "Artificial Intelligence & Technology",
  "Fintech & Financial Services",
  "Sustainability & Climate",
  "Consumer Brands",
  "Fashion & Creative Industries",
  "Healthtech",
  "Food & Agritech",
  "Education",
  "Enterprise Solutions",
  "Other innovative businesses",
] as const;

export const TEAM_SIZES = ["Solo founder", "2–5", "6–10", "11–25", "26–50", "50+"] as const;

export const STAGES = [
  "Idea / Research",
  "Prototype",
  "MVP",
  "Early Traction",
  "Revenue Generating",
  "Scaling",
] as const;

export const CUSTOMER_STATUSES = [
  "No customers yet",
  "Pilot customers",
  "Paying customers",
  "Enterprise customers",
] as const;

export const REVENUE_RANGES = [
  "Pre-revenue",
  "Under $1,000",
  "$1,000–$5,000",
  "$5,000–$10,000",
  "$10,000–$50,000",
  "Over $50,000",
  "Prefer not to disclose",
] as const;

export const FUNDING_STAGES = [
  "No",
  "Angel investment",
  "Pre-seed",
  "Seed",
  "Series A or later",
  "Other",
] as const;

export const NEEDS = [
  "Investment",
  "Strategic partnerships",
  "New customers",
  "Distribution partners",
  "Talent / Hiring",
  "Mentorship",
  "Media exposure",
  "International expansion",
  "Other",
] as const;

export const ATTENDANCE = ["Yes", "No"] as const;

// What people see for each stored option value. Values stay stable in the database;
// only the wording shown on the page lives here.
export const OPTION_LABELS: Record<string, string> = {
  "Artificial Intelligence & Technology": "Inteligencia artificial y tecnología",
  "Fintech & Financial Services": "Fintech y servicios financieros",
  "Sustainability & Climate": "Sostenibilidad y clima",
  "Consumer Brands": "Marcas de consumo",
  "Fashion & Creative Industries": "Moda e industrias creativas",
  Healthtech: "Tecnología para la salud",
  "Food & Agritech": "Alimentos y agrotecnología",
  Education: "Educación",
  "Enterprise Solutions": "Soluciones empresariales",
  "Other innovative businesses": "Otros negocios innovadores",

  "Solo founder": "Solo fundador/a",

  "Idea / Research": "Idea / investigación",
  Prototype: "Prototipo",
  MVP: "MVP",
  "Early Traction": "Tracción inicial",
  "Revenue Generating": "Generando ingresos",
  Scaling: "Escalando",

  "No customers yet": "Aún no tenemos clientes",
  "Pilot customers": "Clientes piloto",
  "Paying customers": "Clientes que pagan",
  "Enterprise customers": "Clientes corporativos",

  "Pre-revenue": "Aún sin ingresos",
  "Under $1,000": "Menos de $1.000",
  "$1,000–$5,000": "$1.000–$5.000",
  "$5,000–$10,000": "$5.000–$10.000",
  "$10,000–$50,000": "$10.000–$50.000",
  "Over $50,000": "Más de $50.000",
  "Prefer not to disclose": "Prefiero no decirlo",

  "Angel investment": "Inversión ángel",
  "Pre-seed": "Pre-semilla (pre-seed)",
  Seed: "Semilla (seed)",
  "Series A or later": "Serie A o posterior",

  Investment: "Inversión",
  "Strategic partnerships": "Alianzas estratégicas",
  "New customers": "Nuevos clientes",
  "Distribution partners": "Socios de distribución",
  "Talent / Hiring": "Talento / contratación",
  Mentorship: "Mentoría",
  "Media exposure": "Exposición en medios",
  "International expansion": "Expansión internacional",
  Other: "Otro",

  Yes: "Sí",
};

export const optionLabel = (value: string) => OPTION_LABELS[value] ?? value;

// Bump when the consent wording below changes, so each record shows what was accepted.
export const CONSENT_VERSION = "2026-11-30-es";

export const CONSENTS = {
  accuracyConsent: "Confirmo que la información enviada es correcta.",
  privacyConsent:
    "He leído la política de privacidad y autorizo a Sunset Connect a usar mis datos para revisar esta aplicación y seleccionar a las empresas del evento.",
  contactConsent: "Acepto que me contacten en relación con esta aplicación.",
  marketingConsent:
    "Si mi empresa es seleccionada, autorizo a Sunset Connect a mostrarla, junto con mi perfil como fundador/a y la información enviada, en su sitio web, boletín y redes sociales.",
} as const;

const MAX_YEAR = 2027;
const LONG_TEXT = 2000;

const REQUIRED = "Este campo es obligatorio.";
const PICK_ONE = "Selecciona una opción.";
const PICK_SOME = "Selecciona al menos una opción.";

function normalizeUrl(value: string) {
  const trimmed = value.trim();
  if (!trimmed) return trimmed;
  return /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
}

function hostOf(value: string) {
  try {
    const url = new URL(value);
    if (url.protocol !== "https:" && url.protocol !== "http:") return null;
    return url.hostname.toLowerCase();
  } catch {
    return null;
  }
}

const hostMatches = (host: string | null, domains: string[]) =>
  !!host && domains.some((d) => host === d || host.endsWith(`.${d}`));

const shortText = (max: number) =>
  z.string().trim().min(1, REQUIRED).max(max, `Máximo ${max} caracteres.`);

const longText = z
  .string()
  .trim()
  .min(1, REQUIRED)
  .max(LONG_TEXT, `Máximo ${LONG_TEXT} caracteres.`);

const optionalLongText = z.string().trim().max(LONG_TEXT, `Máximo ${LONG_TEXT} caracteres.`);

const url = (domains?: string[], message = "Ingresa un enlace válido.") =>
  z
    .string()
    .transform(normalizeUrl)
    .pipe(
      z
        .string()
        .min(1, REQUIRED)
        .max(300, "El enlace es demasiado largo.")
        .refine((v) => {
          const host = hostOf(v);
          return !!host?.includes(".") && (!domains || hostMatches(host, domains));
        }, message),
    );

const optionalUrl = (domains?: string[], message = "Ingresa un enlace válido.") =>
  z
    .string()
    .transform(normalizeUrl)
    .pipe(
      z
        .string()
        .max(300, "El enlace es demasiado largo.")
        .refine((v) => {
          if (!v) return true;
          const host = hostOf(v);
          return !!host?.includes(".") && (!domains || hostMatches(host, domains));
        }, message),
    );

const wholeNumber = (min: number, max: number, rangeMessage: string) =>
  z
    .string()
    .trim()
    .min(1, REQUIRED)
    .regex(/^\d+$/, "Ingresa un número entero.")
    .transform(Number)
    .pipe(z.number().min(min, rangeMessage).max(max, rangeMessage));

export const stepSchemas = [
  z.object({
    founderName: shortText(120),
    founderEmail: z.string().trim().min(1, REQUIRED).max(254).pipe(z.email("Ingresa un email válido.")),
    phone: z
      .string()
      .trim()
      .min(1, REQUIRED)
      .regex(/^\+?[\d\s().-]{6,40}$/, "Ingresa un número válido, idealmente con código de país."),
    linkedinUrl: url(["linkedin.com"], "Ingresa la URL de tu perfil de LinkedIn."),
    founderRole: shortText(120),
    location: shortText(120),
  }),
  z.object({
    companyName: shortText(120),
    website: optionalUrl(),
    companyLinkedin: optionalUrl(["linkedin.com"], "Ingresa una URL de LinkedIn."),
    industry: z.array(z.enum(INDUSTRIES)).min(1, PICK_SOME),
    foundedYear: wholeNumber(1900, MAX_YEAR, `Ingresa un año entre 1900 y ${MAX_YEAR}.`),
    operatingMarkets: shortText(300),
    teamSize: z.enum(TEAM_SIZES, { error: PICK_ONE }),
  }),
  z.object({
    problem: longText,
    solution: longText,
    targetCustomer: longText,
    differentiation: longText,
    businessModel: longText,
    stage: z.enum(STAGES, { error: PICK_ONE }),
  }),
  z.object({
    customerStatus: z.enum(CUSTOMER_STATUSES, { error: PICK_ONE }),
    customerCount: wholeNumber(0, 1_000_000_000, "Ingresa un número válido."),
    monthlyRevenue: z.union([z.literal(""), z.enum(REVENUE_RANGES)]),
    fundingStage: z.enum(FUNDING_STAGES, { error: PICK_ONE }),
    achievements: longText,
    needs: z.array(z.enum(NEEDS)).min(1, PICK_SOME),
    expectedValue: longText,
  }),
  z.object({
    reasonToPitch: longText,
    mainMessage: longText,
    desiredConnections: longText,
    pitchVideoUrl: optionalUrl(
      ["youtube.com", "youtu.be", "vimeo.com", "loom.com"],
      "Usa un enlace de YouTube, Vimeo o Loom.",
    ),
    canAttend: z.enum(ATTENDANCE, { error: PICK_ONE }),
    representative: shortText(200),
    additionalNotes: optionalLongText,
    accuracyConsent: z.literal(true, { error: "Necesitamos esta confirmación para continuar." }),
    privacyConsent: z.literal(true, { error: "Necesitamos esta autorización para revisar tu aplicación." }),
    contactConsent: z.literal(true, { error: "Necesitamos poder contactarte sobre tu aplicación." }),
    marketingConsent: z.boolean(),
  }),
] as const;

export const applicationSchema = z.object({
  ...stepSchemas[0].shape,
  ...stepSchemas[1].shape,
  ...stepSchemas[2].shape,
  ...stepSchemas[3].shape,
  ...stepSchemas[4].shape,
});

export type Application = z.output<typeof applicationSchema>;

// What the form holds before validation: free strings, arrays and booleans.
type Loosen<T> = T extends readonly unknown[] ? string[] : T extends boolean ? boolean : string;
export type ApplicationValues = { [K in keyof z.input<typeof applicationSchema>]: Loosen<z.input<typeof applicationSchema>[K]> };

export const emptyApplication: ApplicationValues = {
  founderName: "",
  founderEmail: "",
  phone: "",
  linkedinUrl: "",
  founderRole: "",
  location: "",
  companyName: "",
  website: "",
  companyLinkedin: "",
  industry: [],
  foundedYear: "",
  operatingMarkets: "",
  teamSize: "",
  problem: "",
  solution: "",
  targetCustomer: "",
  differentiation: "",
  businessModel: "",
  stage: "",
  customerStatus: "",
  customerCount: "",
  monthlyRevenue: "",
  fundingStage: "",
  achievements: "",
  needs: [],
  expectedValue: "",
  reasonToPitch: "",
  mainMessage: "",
  desiredConnections: "",
  pitchVideoUrl: "",
  canAttend: "",
  representative: "",
  additionalNotes: "",
  accuracyConsent: false,
  privacyConsent: false,
  contactConsent: false,
  marketingConsent: false,
};

// ---------------------------------------------------------------------------
// Files
// ---------------------------------------------------------------------------

const MB = 1024 * 1024;

const MIME_BY_EXTENSION = {
  pdf: "application/pdf",
  png: "image/png",
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  svg: "image/svg+xml",
} as const;

type Extension = keyof typeof MIME_BY_EXTENSION;

export const FILE_RULES = {
  pitchDeck: { required: false, maxBytes: 15 * MB, extensions: ["pdf"] as Extension[] },
  companyLogo: { required: true, maxBytes: 5 * MB, extensions: ["png", "jpg", "jpeg", "svg"] as Extension[] },
  founderPhoto: { required: true, maxBytes: 5 * MB, extensions: ["png", "jpg", "jpeg"] as Extension[] },
};

export type FileKind = keyof typeof FILE_RULES;
export const FILE_KINDS = Object.keys(FILE_RULES) as FileKind[];

export type FileMeta = { name: string; size: number };

export function fileExtension(name: string) {
  return name.split(".").pop()?.toLowerCase() ?? "";
}

export function mimeForFile(kind: FileKind, name: string): string | null {
  const ext = fileExtension(name) as Extension;
  return FILE_RULES[kind].extensions.includes(ext) ? MIME_BY_EXTENSION[ext] : null;
}

export function allowedMimeTypes(kind: FileKind): string[] {
  return FILE_RULES[kind].extensions.map((ext) => MIME_BY_EXTENSION[ext]);
}

export function fileError(kind: FileKind, file: FileMeta | null): string | null {
  const rule = FILE_RULES[kind];
  if (!file) return rule.required ? REQUIRED : null;
  if (!mimeForFile(kind, file.name)) {
    return `Formato no permitido. Usa ${rule.extensions.filter((e) => e !== "jpeg").map((e) => e.toUpperCase()).join(", ")}.`;
  }
  if (file.size <= 0) return "El archivo está vacío.";
  if (file.size > rule.maxBytes) return `El archivo supera ${rule.maxBytes / MB} MB.`;
  return null;
}

// Storage layout: <submissionId>/<kind>.<ext>
export function storagePath(submissionId: string, kind: FileKind, name: string) {
  const ext = fileExtension(name);
  return `${submissionId}/${kind}.${ext === "jpeg" ? "jpg" : ext}`;
}

export const STORAGE_BUCKET = "pitch-night-applications";

// Anti-spam: a real applicant needs far longer than this to get through five steps.
export const MIN_FILL_MS = 20_000;
