"use client";

import { useEffect, useState, type ReactNode } from "react";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { cn } from "@/lib/utils";
import { track, type PitchNightEvent } from "@/lib/analytics";
import { pitchNight } from "@/data/pitchNight";

export function PitchNightView() {
  useEffect(() => {
    track("pitch_night_view");
  }, []);
  return null;
}

export function TrackedLink({
  href,
  event = "pitch_night_apply_click",
  location,
  className,
  children,
  external,
}: {
  href: string;
  event?: PitchNightEvent;
  location: string;
  className?: string;
  children: ReactNode;
  external?: boolean;
}) {
  const onClick = () => track(event, { location });
  // Plain anchors for in-page links so the browser fires hashchange (the registration
  // section listens for #presentar).
  if (href.startsWith("#")) {
    return (
      <a href={href} className={className} onClick={onClick}>
        {children}
      </a>
    );
  }
  return (
    <Link
      href={href}
      className={className}
      onClick={onClick}
      {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
    >
      {children}
    </Link>
  );
}

// Outbound link to the Luma event. Returns null while links.luma isn't configured,
// so callers render their own "abrirá pronto" fallback.
export function LumaLink({
  location,
  role,
  className,
  children,
}: {
  location: string;
  role?: string;
  className?: string;
  children: ReactNode;
}) {
  const href = pitchNight.links.luma;
  if (!href) return null;
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={className}
      onClick={() => track("pitch_night_luma_click", role ? { location, role } : { location })}
    >
      {children}
    </a>
  );
}

export function PitchNightHeader() {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={cn(
        "fixed top-0 inset-x-0 z-50 flex items-center justify-between px-4 sm:px-6 md:px-12 transition-all duration-300",
        scrolled ? "bg-brand-midnight/90 backdrop-blur-lg border-b border-white/10 py-3" : "bg-transparent py-5",
      )}
    >
      <Link href="/" className="flex items-center gap-3 text-brand-white" aria-label="Inicio de Sunset Connect">
        <span className="flex flex-col gap-[3px]" aria-hidden="true">
          <span className="h-[2px] w-6 bg-brand-green" />
          <span className="h-[2px] w-7 bg-brand-yellow translate-x-2" />
          <span className="h-[2px] w-6 bg-brand-coral" />
        </span>
        <span className="font-sans font-bold tracking-tight text-[15px] hidden sm:inline">Sunset Connect</span>
      </Link>

      <nav className="hidden lg:flex items-center gap-9 font-sans font-medium text-sm text-brand-white/75" aria-label="Pitch Night">
        <a href="#experience" className="hover:text-white transition-colors">La experiencia</a>
        <a href="#featured" className="hover:text-white transition-colors">Empresa destacada</a>
        <a href="#who" className="hover:text-white transition-colors">¿Quién puede aplicar?</a>
        <a href="#details" className="hover:text-white transition-colors">Detalles</a>
      </nav>

      <TrackedLink
        href="#apply"
        event="pitch_night_register_click"
        location="header"
        className="h-10 px-5 inline-flex items-center rounded-2xl bg-brand-coral text-white font-sans font-semibold text-sm hover:bg-[#FF4049] transition-colors"
      >
        Regístrate
      </TrackedLink>
    </header>
  );
}

// Overlapping Sunset Connect "profiles" (the three-bar mark) drifting on motion lines.
const profiles = [
  { top: "8%", left: "18%", scale: 1.25, colors: ["bg-brand-green", "bg-brand-yellow", "bg-brand-coral"], drift: 18 },
  { top: "30%", left: "42%", scale: 1.7, colors: ["bg-brand-yellow", "bg-brand-orange", "bg-brand-cobalt"], drift: -22 },
  { top: "52%", left: "8%", scale: 1.05, colors: ["bg-brand-coral", "bg-brand-green", "bg-brand-yellow"], drift: 14 },
  { top: "62%", left: "50%", scale: 1.3, colors: ["bg-brand-cream", "bg-brand-coral", "bg-brand-orange"], drift: -16 },
  { top: "18%", left: "62%", scale: 0.85, colors: ["bg-brand-cyan", "bg-brand-green", "bg-brand-yellow"], drift: 12 },
];

const motionLines = [
  { top: "14%", width: "70%", color: "bg-brand-green/60", duration: 7 },
  { top: "36%", width: "92%", color: "bg-brand-yellow/50", duration: 9 },
  { top: "47%", width: "58%", color: "bg-brand-coral/60", duration: 6 },
  { top: "71%", width: "84%", color: "bg-brand-orange/50", duration: 8 },
  { top: "86%", width: "64%", color: "bg-brand-cobalt", duration: 10 },
];

export function HeroGraphic() {
  const reduce = useReducedMotion();

  return (
    <div className="relative w-full aspect-[5/4] max-w-[640px] ml-auto" aria-hidden="true">
      {motionLines.map((line, i) => (
        <motion.div
          key={`line-${i}`}
          className={cn("absolute right-0 h-px md:h-[2px] rounded-l-full", line.color)}
          style={{ top: line.top, width: line.width }}
          initial={{ scaleX: 0, originX: 1 }}
          animate={reduce ? { scaleX: 1 } : { scaleX: [1, 0.82, 1] }}
          transition={
            reduce
              ? { duration: 0 }
              : { duration: line.duration, repeat: Infinity, ease: "easeInOut", delay: i * 0.15 }
          }
        />
      ))}
      {profiles.map((p, i) => (
        <motion.div
          key={`profile-${i}`}
          className="absolute flex flex-col gap-[6px] md:gap-[9px] mix-blend-screen"
          style={{ top: p.top, left: p.left, scale: p.scale }}
          initial={{ opacity: 0, x: 40 }}
          animate={reduce ? { opacity: 1, x: 0 } : { opacity: 1, x: [0, p.drift, 0] }}
          transition={
            reduce
              ? { duration: 0 }
              : {
                  opacity: { duration: 0.8, delay: 0.2 + i * 0.12 },
                  x: { duration: 6 + i, repeat: Infinity, ease: "easeInOut", delay: i * 0.3 },
                }
          }
        >
          <span className={cn("block h-[10px] md:h-[14px] w-[96px] md:w-[140px] rounded-full", p.colors[0])} />
          <span className={cn("block h-[10px] md:h-[14px] w-[112px] md:w-[164px] rounded-full translate-x-[28px] md:translate-x-[40px]", p.colors[1])} />
          <span className={cn("block h-[10px] md:h-[14px] w-[96px] md:w-[140px] rounded-full", p.colors[2])} />
        </motion.div>
      ))}
    </div>
  );
}
