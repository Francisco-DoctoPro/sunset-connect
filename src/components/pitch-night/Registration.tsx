"use client";

import { useState, useSyncExternalStore } from "react";
import { cn } from "@/lib/utils";
import { track } from "@/lib/analytics";
import { config } from "@/data/config";
import { PITCH_HASH, pitchNight } from "@/data/pitchNight";
import { ApplicationForm } from "./ApplicationForm";
import { LumaLink } from "./client";

const ROLES = [
  { id: "business", label: "Empresario/a", text: "Lidero o soy dueño/a de una empresa.", color: "bg-brand-yellow" },
  { id: "investor", label: "Inversionista", text: "Invierto o quiero invertir en nuevos proyectos.", color: "bg-brand-coral" },
  { id: "executive", label: "Ejecutivo/a", text: "Trabajo en una empresa u organización.", color: "bg-brand-orange" },
  { id: "other", label: "Otro perfil", text: "Profesional, creativo/a, estudiante o aliado/a.", color: "bg-brand-cyan" },
] as const;

const card =
  "group w-full text-left rounded-2xl border bg-white px-5 py-4 flex items-center gap-4 font-sans transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-cobalt/40";

function subscribeHash(onChange: () => void) {
  window.addEventListener("hashchange", onChange);
  return () => window.removeEventListener("hashchange", onChange);
}

const readHash = () => window.location.hash;

function RoleCard({ label, text, color, trailing }: { label: string; text: string; color: string; trailing: string }) {
  return (
    <>
      <span className={cn("h-10 w-[5px] shrink-0 rounded-full", color)} aria-hidden="true" />
      <span className="flex-1 min-w-0">
        <span className="block font-semibold text-lg text-brand-midnight">{label}</span>
        <span className="block text-sm text-brand-midnight/60">{text}</span>
      </span>
      <span className="shrink-0 text-sm font-semibold text-brand-cobalt" aria-hidden="true">
        {trailing}
      </span>
    </>
  );
}

function LumaPending() {
  return (
    <p className="rounded-xl bg-brand-cream px-4 py-3 font-sans text-sm text-brand-midnight/75">
      El registro de asistentes abrirá pronto. Escríbenos a{" "}
      <a
        href={`mailto:${config.social.email}?subject=${encodeURIComponent("Pitch Night 2027 — Registro")}`}
        className="font-semibold text-brand-cobalt underline underline-offset-4"
      >
        {config.social.email}
      </a>{" "}
      y te avisaremos.
    </p>
  );
}

export function Registration() {
  const hash = useSyncExternalStore(subscribeHash, readHash, () => "");
  const [founderOpen, setFounderOpen] = useState(false);
  const [pitching, setPitching] = useState(false);
  const lumaReady = !!pitchNight.links.luma;

  if (pitching || hash === PITCH_HASH) {
    return (
      <ApplicationForm
        onBack={() => {
          setPitching(false);
          setFounderOpen(true);
          if (window.location.hash === PITCH_HASH) {
            history.replaceState(null, "", "#apply");
            window.dispatchEvent(new HashChangeEvent("hashchange"));
          }
        }}
      />
    );
  }

  return (
    <div className="rounded-[28px] bg-white/70 border border-brand-midnight/10 p-6 sm:p-8 md:p-12 flex flex-col gap-8">
      <div className="flex flex-col gap-3">
        <h3 className="font-sans font-bold text-3xl md:text-4xl leading-[1.1] tracking-tight text-brand-midnight">
          ¿Cómo quieres participar?
        </h3>
        <p className="font-sans text-base text-brand-midnight/65">Elige la opción que mejor te describa.</p>
      </div>

      <ul className="flex flex-col gap-3">
        <li className="flex flex-col gap-3">
          <button
            type="button"
            aria-expanded={founderOpen}
            aria-controls="founder-options"
            onClick={() => {
              if (!founderOpen) track("pitch_night_role_select", { role: "founder" });
              setFounderOpen(!founderOpen);
            }}
            className={cn(card, founderOpen ? "border-brand-midnight" : "border-brand-midnight/15 hover:border-brand-midnight/40")}
          >
            <RoleCard
              label="Emprendedor/a o founder"
              text="Estoy construyendo una startup o un proyecto."
              color="bg-brand-green"
              trailing={founderOpen ? "−" : "+"}
            />
          </button>

          {founderOpen && (
            <div id="founder-options" className="grid sm:grid-cols-2 gap-3 sm:pl-6">
              <button
                type="button"
                onClick={() => {
                  track("pitch_night_role_select", { role: "founder", intent: "pitch" });
                  setPitching(true);
                }}
                className="text-left rounded-2xl bg-brand-midnight text-brand-white px-5 py-5 font-sans flex flex-col gap-2 hover:bg-brand-cobalt transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-cobalt/40"
              >
                <span className="font-bold text-lg">Quiero presentar mi proyecto →</span>
                <span className="text-sm text-brand-white/75 leading-relaxed">
                  Completa la aplicación aquí (unos diez minutos) y después tu registro en Luma.
                </span>
              </button>
              {lumaReady ? (
                <LumaLink
                  location="registration"
                  role="founder"
                  className="rounded-2xl border border-brand-midnight/15 bg-white px-5 py-5 font-sans flex flex-col gap-2 hover:border-brand-midnight/40 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-cobalt/40"
                >
                  <span className="font-bold text-lg text-brand-midnight">Solo quiero asistir ↗</span>
                  <span className="text-sm text-brand-midnight/65 leading-relaxed">Regístrate directamente en Luma.</span>
                </LumaLink>
              ) : (
                <div className="rounded-2xl border border-dashed border-brand-midnight/20 px-5 py-5 font-sans flex flex-col gap-2">
                  <span className="font-bold text-lg text-brand-midnight/60">Solo quiero asistir</span>
                  <span className="text-sm text-brand-midnight/55 leading-relaxed">El registro en Luma abrirá pronto.</span>
                </div>
              )}
            </div>
          )}
        </li>

        {ROLES.map((role) => (
          <li key={role.id}>
            {lumaReady ? (
              <LumaLink
                location="registration"
                role={role.id}
                className={cn(card, "border-brand-midnight/15 hover:border-brand-midnight/40")}
              >
                <RoleCard label={role.label} text={role.text} color={role.color} trailing="Luma ↗" />
              </LumaLink>
            ) : (
              <div className={cn(card, "border-brand-midnight/10 opacity-70")}>
                <RoleCard label={role.label} text={role.text} color={role.color} trailing="Pronto" />
              </div>
            )}
          </li>
        ))}
      </ul>

      {lumaReady ? (
        <p className="font-sans text-sm text-brand-midnight/60 border-t border-brand-midnight/10 pt-6">
          El registro de asistentes se hace en Luma: ahí recibirás la confirmación, la ubicación exacta y los
          recordatorios del evento.
        </p>
      ) : (
        <LumaPending />
      )}
    </div>
  );
}
