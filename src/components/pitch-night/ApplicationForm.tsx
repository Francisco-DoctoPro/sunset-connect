"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { cn } from "@/lib/utils";
import { track } from "@/lib/analytics";
import { config } from "@/data/config";
import { pitchNight } from "@/data/pitchNight";
import { prepareUploads, submitApplication, type ActionFailure } from "@/app/pitch-night/actions";
import {
  applicationSchema,
  ATTENDANCE,
  CONSENTS,
  CUSTOMER_STATUSES,
  emptyApplication,
  FILE_KINDS,
  fileError,
  FUNDING_STAGES,
  INDUSTRIES,
  mimeForFile,
  NEEDS,
  REVENUE_RANGES,
  STAGES,
  stepSchemas,
  TEAM_SIZES,
  type ApplicationValues,
  type FileKind,
} from "@/lib/pitch-night/application";
import { ChoiceGroup, ConsentCheckbox, FileField, TextArea, TextField } from "./fields";

const STEPS = [
  { label: "About you", title: "First, let's meet the founder.", color: "bg-brand-green" },
  { label: "About your company", title: "Tell us what you're building.", color: "bg-brand-yellow" },
  { label: "Your business", title: "Help us understand your business.", color: "bg-brand-coral" },
  { label: "Traction & opportunities", title: "Show us what you've accomplished.", color: "bg-brand-orange" },
  { label: "Your pitch", title: "Why should we select your company?", color: "bg-brand-cobalt" },
];

const STEP_OF_FIELD: Record<string, number> = Object.fromEntries(
  stepSchemas.flatMap((schema, step) => Object.keys(schema.shape).map((key) => [key, step])),
);
FILE_KINDS.forEach((kind) => (STEP_OF_FIELD[kind] = 4));

const DRAFT_KEY = "sunset-pitch-night-draft-v1";

type Files = Record<FileKind, File | null>;
type Errors = Record<string, string>;
type Status = "idle" | "uploading" | "submitting" | "success";
type Draft = { values: ApplicationValues; step: number; startedAt: number | null; submissionId: string | null };

const FAILURE_MESSAGES: Record<ActionFailure["error"], string> = {
  closed: "Las aplicaciones para Pitch Night 2027 todavía no están abiertas.",
  unavailable: `El formulario no está disponible en este momento. Escríbenos a ${config.social.email} y te ayudamos.`,
  invalid: "Revisa los campos marcados antes de enviar.",
  spam: "No pudimos enviar tu aplicación. Espera unos segundos e inténtalo de nuevo.",
  rate_limited: "Recibimos varias aplicaciones desde tu conexión en la última hora. Inténtalo más tarde.",
  duplicate: `Ya recibimos una aplicación de este email para esta empresa. Si necesitas actualizarla, escríbenos a ${config.social.email}.`,
  files: "Revisa los archivos marcados y vuelve a subirlos.",
  server: "Algo salió mal al enviar. Tus respuestas siguen aquí; inténtalo de nuevo.",
};

function readDraftRaw() {
  try {
    return localStorage.getItem(DRAFT_KEY);
  } catch {
    return null;
  }
}

const noSubscribe = () => () => {};

function parseDraft(raw: string | null): Draft | null {
  try {
    if (!raw) return null;
    const draft = JSON.parse(raw) as Draft;
    return { ...draft, values: { ...emptyApplication, ...draft.values } };
  } catch {
    return null;
  }
}

function errorsFromIssues(issues: { path: PropertyKey[]; message: string }[]): Errors {
  const errors: Errors = {};
  for (const issue of issues) errors[String(issue.path[0])] ??= issue.message;
  return errors;
}

function fileErrors(files: Files): Errors {
  const errors: Errors = {};
  for (const kind of FILE_KINDS) {
    const message = fileError(kind, files[kind]);
    if (message) errors[kind] = message;
  }
  return errors;
}

async function uploadToSignedUrl(signedUrl: string, file: File) {
  const body = new FormData();
  body.append("cacheControl", "3600");
  body.append("", file);
  const res = await fetch(signedUrl, { method: "PUT", body, headers: { "x-upsert": "true" } });
  if (!res.ok) throw new Error(`Upload failed with ${res.status}`);
}

export function ApplicationForm() {
  const [values, setValues] = useState<ApplicationValues>(emptyApplication);
  const [files, setFiles] = useState<Files>({ pitchDeck: null, companyLogo: null, founderPhoto: null });
  const [step, setStep] = useState(0);
  const [errors, setErrors] = useState<Errors>({});
  const [status, setStatus] = useState<Status>("idle");
  const [formError, setFormError] = useState<string | null>(null);
  const [draftHandled, setDraftHandled] = useState(false);
  const draftRaw = useSyncExternalStore(noSubscribe, readDraftRaw, () => null);
  const [honeypot, setHoneypot] = useState("");

  const startedAt = useRef<number | null>(null);
  const submissionId = useRef<string | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const movedStep = useRef(false);

  const restoreDraft = () => {
    const draft = parseDraft(draftRaw);
    setDraftHandled(true);
    if (!draft) return;
    startedAt.current = draft.startedAt ?? Date.now();
    submissionId.current = draft.submissionId;
    setValues(draft.values);
    setStep(Math.min(Math.max(draft.step, 0), STEPS.length - 1));
  };

  useEffect(() => {
    if (status === "success" || startedAt.current === null) return;
    const timer = setTimeout(() => {
      try {
        const draft: Draft = { values, step, startedAt: startedAt.current, submissionId: submissionId.current };
        localStorage.setItem(DRAFT_KEY, JSON.stringify(draft));
      } catch {
        // Storage can be unavailable (private mode); the form still works without drafts.
      }
    }, 400);
    return () => clearTimeout(timer);
  }, [values, step, status]);

  useEffect(() => {
    if (!movedStep.current) return;
    containerRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    headingRef.current?.focus({ preventScroll: true });
  }, [step, status]);

  const markStarted = () => {
    setDraftHandled(true);
    if (startedAt.current !== null) return;
    startedAt.current = Date.now();
    track("pitch_night_form_start");
  };

  const set = <K extends keyof ApplicationValues>(key: K, value: ApplicationValues[K]) => {
    markStarted();
    setValues((prev) => ({ ...prev, [key]: value }));
    setErrors((prev) => {
      if (!prev[key]) return prev;
      const next = { ...prev };
      delete next[key];
      return next;
    });
  };

  const setFile = (kind: FileKind, file: File | null) => {
    markStarted();
    setFiles((prev) => ({ ...prev, [kind]: file }));
    setErrors((prev) => {
      const next = { ...prev };
      const message = file ? fileError(kind, file) : null;
      if (message) next[kind] = message;
      else delete next[kind];
      return next;
    });
  };

  const focusFirstError = (errs: Errors) => {
    if (!Object.keys(errs).length) return;
    requestAnimationFrame(() => {
      // Focus whichever invalid field comes first on the page.
      const el = Object.keys(errs)
        .map((key) => document.getElementById(`field-${key}`))
        .filter((node): node is HTMLElement => !!node)
        .sort((a, b) => (a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1))[0];
      el?.scrollIntoView({ behavior: "smooth", block: "center" });
      el?.focus({ preventScroll: true });
    });
  };

  const goTo = (next: number) => {
    movedStep.current = true;
    setFormError(null);
    setStep(next);
  };

  const validateStep = (index: number): Errors => {
    const result = stepSchemas[index].safeParse(values);
    const errs = result.success ? {} : errorsFromIssues(result.error.issues);
    return index === 4 ? { ...errs, ...fileErrors(files) } : errs;
  };

  const handleNext = () => {
    const errs = validateStep(step);
    setErrors(errs);
    if (Object.keys(errs).length) {
      focusFirstError(errs);
      return;
    }
    track("pitch_night_form_step", { step: step + 1 });
    goTo(step + 1);
  };

  const applyFailure = (failure: ActionFailure) => {
    track("pitch_night_form_error", { reason: failure.error });
    setStatus("idle");
    setFormError(FAILURE_MESSAGES[failure.error]);
    if (failure.fieldErrors && Object.keys(failure.fieldErrors).length) {
      setErrors(failure.fieldErrors);
      const firstStep = Math.min(...Object.keys(failure.fieldErrors).map((k) => STEP_OF_FIELD[k] ?? 4));
      if (firstStep !== step) goTo(firstStep);
      else focusFirstError(failure.fieldErrors);
    }
  };

  const handleSubmit = async () => {
    if (status !== "idle") return;
    setFormError(null);

    const stepErrs = validateStep(4);
    const full = applicationSchema.safeParse(values);
    const allErrs = { ...(full.success ? {} : errorsFromIssues(full.error.issues)), ...stepErrs };
    if (Object.keys(allErrs).length) {
      setErrors(allErrs);
      const firstStep = Math.min(...Object.keys(allErrs).map((k) => STEP_OF_FIELD[k] ?? 4));
      if (firstStep !== step) goTo(firstStep);
      else focusFirstError(allErrs);
      return;
    }

    submissionId.current ??= crypto.randomUUID();
    const guard = {
      submissionId: submissionId.current,
      startedAt: startedAt.current ?? Date.now(),
      website2: honeypot,
    };

    try {
      setStatus("uploading");
      const selected = FILE_KINDS.flatMap((kind) => (files[kind] ? [{ kind, file: files[kind] }] : []));
      const prepared = await prepareUploads(
        guard,
        { founderEmail: values.founderEmail, companyName: values.companyName },
        selected.map(({ kind, file }) => ({ kind, name: file.name, size: file.size })),
      );
      if (!prepared.ok) return applyFailure(prepared);

      const paths: Partial<Record<FileKind, string>> = {};
      for (const target of prepared.targets) {
        const original = selected.find((s) => s.kind === target.kind)!.file;
        // Give the upload an explicit type; some browsers leave File.type empty.
        const typed = new File([original], original.name, { type: mimeForFile(target.kind, original.name)! });
        await uploadToSignedUrl(target.signedUrl, typed);
        paths[target.kind] = target.path;
      }

      setStatus("submitting");
      const result = await submitApplication(guard, values, paths);
      if (!result.ok) return applyFailure(result);

      track("pitch_night_form_submit");
      try {
        localStorage.removeItem(DRAFT_KEY);
      } catch {}
      movedStep.current = true;
      setStatus("success");
    } catch (err) {
      console.error(err);
      applyFailure({ ok: false, error: "server" });
    }
  };

  const busy = status === "uploading" || status === "submitting";

  if (status === "success") {
    return (
      <div ref={containerRef} className="scroll-mt-28 rounded-[28px] bg-brand-midnight text-brand-white p-8 md:p-14 relative overflow-hidden">
        <div className="absolute right-0 top-10 w-1/2 flex flex-col gap-3 items-end opacity-80 pointer-events-none" aria-hidden="true">
          <div className="h-[5px] w-full bg-brand-green rounded-l-full" />
          <div className="h-[5px] w-3/4 bg-brand-yellow rounded-l-full" />
          <div className="h-[5px] w-5/6 bg-brand-coral rounded-l-full" />
        </div>
        <div className="relative flex flex-col gap-6 max-w-xl pt-16">
          <h3 ref={headingRef} tabIndex={-1} className="font-sans font-bold text-4xl md:text-5xl leading-[1.05] tracking-tight focus:outline-none">
            Thank you for applying!
          </h3>
          <div className="font-sans text-lg text-brand-white/80 leading-relaxed flex flex-col gap-4" role="status">
            <p>Your application has been successfully received.</p>
            <p>Our team will review your company and contact selected participants directly.</p>
            <p>We appreciate your interest in being part of Sunset Connect Pitch Night 2027.</p>
            <p className="text-brand-yellow font-semibold">See you soon!</p>
          </div>
        </div>
      </div>
    );
  }

  if (!pitchNight.applicationsOpen) {
    return (
      <div className="rounded-[28px] bg-white p-8 md:p-12 font-sans text-brand-midnight flex flex-col gap-4">
        <span className="h-[5px] w-16 rounded-full bg-brand-yellow" aria-hidden="true" />
        <p className="text-2xl md:text-3xl font-bold tracking-tight">Applications open soon.</p>
        <p className="text-brand-midnight/70 leading-relaxed">
          Estamos preparando el formulario. Escríbenos a{" "}
          <a href={`mailto:${config.social.email}?subject=${encodeURIComponent("Pitch Night 2027 — Avísame")}`} className="font-semibold text-brand-cobalt underline underline-offset-4">
            {config.social.email}
          </a>{" "}
          y te avisaremos cuando abran las aplicaciones.
        </p>
      </div>
    );
  }

  const current = STEPS[step];
  const err = (key: string) => errors[key];

  return (
    <div ref={containerRef} className="scroll-mt-28 rounded-[28px] bg-white/70 border border-brand-midnight/10 p-6 sm:p-8 md:p-12">
      {/* Progress */}
      <div className="flex flex-col gap-4 mb-10">
        <div className="flex items-baseline justify-between gap-4 font-sans">
          <span className="text-sm font-semibold uppercase tracking-widest text-brand-midnight/60">
            Step {step + 1} of {STEPS.length}
          </span>
          <span className="text-sm font-medium text-brand-midnight/60 text-right">{current.label}</span>
        </div>
        <div
          className="grid grid-cols-5 gap-1.5"
          role="progressbar"
          aria-label="Application progress"
          aria-valuemin={1}
          aria-valuemax={STEPS.length}
          aria-valuenow={step + 1}
          aria-valuetext={`Step ${step + 1} of ${STEPS.length}: ${current.label}`}
        >
          {STEPS.map((s, i) => (
            <div
              key={s.label}
              className={cn("h-[5px] rounded-full transition-colors duration-500", i <= step ? s.color : "bg-brand-midnight/10")}
            />
          ))}
        </div>
      </div>

      {draftRaw && !draftHandled && (
        <div className="mb-8 flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-6 rounded-xl bg-brand-cream px-4 py-3 font-sans text-sm text-brand-midnight/80">
          <p className="flex-1">Tienes una aplicación sin terminar guardada en este dispositivo.</p>
          <button type="button" onClick={restoreDraft} className="self-start sm:self-auto font-semibold text-brand-cobalt underline underline-offset-4">
            Continuar donde quedé
          </button>
        </div>
      )}

      <form
        noValidate
        onSubmit={(e) => {
          e.preventDefault();
          if (step < STEPS.length - 1) handleNext();
          else handleSubmit();
        }}
        className="flex flex-col gap-8"
      >
        <h3
          ref={headingRef}
          tabIndex={-1}
          className="font-sans font-bold text-3xl md:text-4xl leading-[1.1] tracking-tight text-brand-midnight focus:outline-none"
        >
          {current.title}
        </h3>

        {/* Honeypot: hidden from people, tempting for bots. */}
        <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
          <label>
            Leave this field empty
            <input type="text" name="website2" tabIndex={-1} autoComplete="off" value={honeypot} onChange={(e) => setHoneypot(e.target.value)} />
          </label>
        </div>

        {step === 0 && (
          <div className="grid gap-6 md:grid-cols-2">
            <TextField name="founderName" label="Full name" autoComplete="name" value={values.founderName} onChange={(v) => set("founderName", v)} error={err("founderName")} />
            <TextField name="founderEmail" label="Email address" type="email" inputMode="email" autoComplete="email" value={values.founderEmail} onChange={(v) => set("founderEmail", v)} error={err("founderEmail")} />
            <TextField name="phone" label="Phone / WhatsApp" type="tel" inputMode="tel" autoComplete="tel" placeholder="+593 99 999 9999" value={values.phone} onChange={(v) => set("phone", v)} error={err("phone")} />
            <TextField name="linkedinUrl" label="LinkedIn profile" type="url" inputMode="url" placeholder="linkedin.com/in/..." value={values.linkedinUrl} onChange={(v) => set("linkedinUrl", v)} error={err("linkedinUrl")} />
            <TextField name="founderRole" label="Your role in the company" autoComplete="organization-title" placeholder="Founder & CEO" value={values.founderRole} onChange={(v) => set("founderRole", v)} error={err("founderRole")} />
            <TextField name="location" label="City and country" placeholder="Cuenca, Ecuador" value={values.location} onChange={(v) => set("location", v)} error={err("location")} />
          </div>
        )}

        {step === 1 && (
          <div className="grid gap-6 md:grid-cols-2">
            <div className="md:col-span-2">
              <TextField name="companyName" label="Company / Startup name" autoComplete="organization" value={values.companyName} onChange={(v) => set("companyName", v)} error={err("companyName")} />
            </div>
            <TextField name="website" label="Website" optional type="url" inputMode="url" placeholder="tuempresa.com" value={values.website} onChange={(v) => set("website", v)} error={err("website")} />
            <TextField name="companyLinkedin" label="Company LinkedIn" optional type="url" inputMode="url" placeholder="linkedin.com/company/..." value={values.companyLinkedin} onChange={(v) => set("companyLinkedin", v)} error={err("companyLinkedin")} />
            <div className="md:col-span-2">
              <ChoiceGroup name="industry" label="Industry" multiple options={INDUSTRIES} value={values.industry} onChange={(v) => set("industry", v)} error={err("industry")} />
            </div>
            <TextField name="foundedYear" label="Year founded" inputMode="numeric" placeholder="2024" maxLength={4} value={values.foundedYear} onChange={(v) => set("foundedYear", v.replace(/\D/g, ""))} error={err("foundedYear")} />
            <TextField name="operatingMarkets" label="Where does your company operate?" placeholder="Ecuador, Colombia..." value={values.operatingMarkets} onChange={(v) => set("operatingMarkets", v)} error={err("operatingMarkets")} />
            <div className="md:col-span-2">
              <ChoiceGroup name="teamSize" label="Number of team members" options={TEAM_SIZES} value={values.teamSize} onChange={(v) => set("teamSize", v)} error={err("teamSize")} />
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="flex flex-col gap-6">
            <TextArea name="problem" label="What problem are you solving?" hint="Describe el problema que estás resolviendo." value={values.problem} onChange={(v) => set("problem", v)} error={err("problem")} />
            <TextArea name="solution" label="What is your solution?" hint="Explica tu producto o servicio." value={values.solution} onChange={(v) => set("solution", v)} error={err("solution")} />
            <TextArea name="targetCustomer" label="Who are your customers?" hint="Describe tu mercado objetivo." value={values.targetCustomer} onChange={(v) => set("targetCustomer", v)} error={err("targetCustomer")} />
            <TextArea name="differentiation" label="What makes your company different?" hint="¿Qué te diferencia de otras soluciones?" value={values.differentiation} onChange={(v) => set("differentiation", v)} error={err("differentiation")} />
            <TextArea name="businessModel" label="How do you make money?" hint="Explica tu modelo de negocio." value={values.businessModel} onChange={(v) => set("businessModel", v)} error={err("businessModel")} />
            <ChoiceGroup name="stage" label="What stage is your company at?" options={STAGES} value={values.stage} onChange={(v) => set("stage", v)} error={err("stage")} />
          </div>
        )}

        {step === 3 && (
          <div className="flex flex-col gap-6">
            <ChoiceGroup name="customerStatus" label="Do you currently have customers?" options={CUSTOMER_STATUSES} value={values.customerStatus} onChange={(v) => set("customerStatus", v)} error={err("customerStatus")} />
            <div className="md:max-w-xs">
              <TextField name="customerCount" label="How many active customers or users do you have?" inputMode="numeric" placeholder="0" value={values.customerCount} onChange={(v) => set("customerCount", v.replace(/\D/g, ""))} error={err("customerCount")} />
            </div>
            <ChoiceGroup name="monthlyRevenue" label="Current monthly revenue" optional options={REVENUE_RANGES} value={values.monthlyRevenue} onChange={(v) => set("monthlyRevenue", v)} error={err("monthlyRevenue")} />
            <ChoiceGroup name="fundingStage" label="Have you raised external capital?" options={FUNDING_STAGES} value={values.fundingStage} onChange={(v) => set("fundingStage", v)} error={err("fundingStage")} />
            <TextArea name="achievements" label="What are your biggest achievements so far?" hint="Clientes, crecimiento, alianzas, reconocimientos, lanzamientos, etc." value={values.achievements} onChange={(v) => set("achievements", v)} error={err("achievements")} />
            <ChoiceGroup name="needs" label="What are you currently looking for?" multiple options={NEEDS} value={values.needs} onChange={(v) => set("needs", v)} error={err("needs")} />
            <TextArea name="expectedValue" label="What would make this event valuable for your company?" value={values.expectedValue} onChange={(v) => set("expectedValue", v)} error={err("expectedValue")} />
          </div>
        )}

        {step === 4 && (
          <div className="flex flex-col gap-6">
            <TextArea name="reasonToPitch" label="Why do you want to present at Sunset Connect Pitch Night?" value={values.reasonToPitch} onChange={(v) => set("reasonToPitch", v)} error={err("reasonToPitch")} />
            <TextArea name="mainMessage" label="What is the main message you want the audience to remember?" value={values.mainMessage} onChange={(v) => set("mainMessage", v)} error={err("mainMessage")} />
            <TextArea name="desiredConnections" label="What specific connections would you like to make?" value={values.desiredConnections} onChange={(v) => set("desiredConnections", v)} error={err("desiredConnections")} />

            <div className="grid gap-6">
              <FileField name="pitchDeck" label="Upload your pitch deck (PDF)" optional hint="PDF, máximo 15 MB." accept="application/pdf,.pdf" file={files.pitchDeck} onChange={(f) => setFile("pitchDeck", f)} error={err("pitchDeck")} />
              <FileField name="companyLogo" label="Company logo" hint="PNG, JPG o SVG, máximo 5 MB." accept="image/png,image/jpeg,image/svg+xml,.png,.jpg,.jpeg,.svg" file={files.companyLogo} onChange={(f) => setFile("companyLogo", f)} error={err("companyLogo")} />
              <FileField name="founderPhoto" label="Founder photo" hint="JPG o PNG, máximo 5 MB." accept="image/png,image/jpeg,.png,.jpg,.jpeg" file={files.founderPhoto} onChange={(f) => setFile("founderPhoto", f)} error={err("founderPhoto")} />
            </div>

            <TextField name="pitchVideoUrl" label="Pitch video" optional type="url" inputMode="url" hint="URL de YouTube, Vimeo o Loom." value={values.pitchVideoUrl} onChange={(v) => set("pitchVideoUrl", v)} error={err("pitchVideoUrl")} />
            <ChoiceGroup name="canAttend" label="Can you attend in person on January 21, 2027?" options={ATTENDANCE} value={values.canAttend} onChange={(v) => set("canAttend", v)} error={err("canAttend")} />
            <TextField name="representative" label="Who will represent the company?" hint="Nombre y cargo." placeholder="Ana Pérez, CEO" value={values.representative} onChange={(v) => set("representative", v)} error={err("representative")} />
            <TextArea name="additionalNotes" label="Anything else we should know?" optional value={values.additionalNotes} onChange={(v) => set("additionalNotes", v)} error={err("additionalNotes")} />

            <div className="flex flex-col gap-4 border-t border-brand-midnight/10 pt-8">
              <ConsentCheckbox name="accuracyConsent" label={CONSENTS.accuracyConsent} checked={values.accuracyConsent} onChange={(v) => set("accuracyConsent", v)} error={err("accuracyConsent")} />
              <ConsentCheckbox name="privacyConsent" label={CONSENTS.privacyConsent} checked={values.privacyConsent} onChange={(v) => set("privacyConsent", v)} error={err("privacyConsent")} />
              <ConsentCheckbox name="contactConsent" label={CONSENTS.contactConsent} checked={values.contactConsent} onChange={(v) => set("contactConsent", v)} error={err("contactConsent")} />
              <ConsentCheckbox name="marketingConsent" label={CONSENTS.marketingConsent} optional checked={values.marketingConsent} onChange={(v) => set("marketingConsent", v)} />
            </div>
          </div>
        )}

        {formError && (
          <p className="rounded-xl bg-[#FFE9EA] px-4 py-3 font-sans text-sm text-[#9E2329]" role="alert">
            {formError}
          </p>
        )}

        <div className="flex flex-col-reverse sm:flex-row sm:items-center sm:justify-between gap-4 pt-2">
          {step > 0 ? (
            <button
              type="button"
              onClick={() => goTo(step - 1)}
              disabled={busy}
              className="h-12 px-6 rounded-2xl font-sans font-semibold text-brand-midnight/70 hover:text-brand-midnight transition-colors disabled:opacity-50"
            >
              ← Back
            </button>
          ) : (
            <span className="hidden sm:block font-sans text-sm text-brand-midnight/50">Toma alrededor de 10 minutos.</span>
          )}
          <button
            type="submit"
            disabled={busy}
            aria-busy={busy}
            className={cn(
              "h-14 px-8 rounded-2xl font-sans font-bold text-white transition-colors disabled:opacity-70 inline-flex items-center justify-center gap-3",
              step === STEPS.length - 1 ? "bg-brand-coral hover:bg-[#FF4049] tracking-wide" : "bg-brand-midnight hover:bg-brand-cobalt",
            )}
          >
            {busy && <span className="h-4 w-4 rounded-full border-2 border-white/40 border-t-white animate-spin" aria-hidden="true" />}
            {status === "uploading"
              ? "Uploading files…"
              : status === "submitting"
                ? "Submitting…"
                : step === STEPS.length - 1
                  ? "SUBMIT APPLICATION"
                  : "Continue →"}
          </button>
        </div>
      </form>
    </div>
  );
}
