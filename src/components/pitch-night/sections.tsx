import Image from "next/image";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { PITCH_HASH, pitchNight, pitchNightDateLabel, pitchNightTimeLabel, type Sponsor } from "@/data/pitchNight";
import { INDUSTRIES, optionLabel } from "@/lib/pitch-night/application";
import { Registration } from "./Registration";
import { HeroGraphic, TrackedLink } from "./client";

const primaryButton =
  "inline-flex items-center justify-center h-14 px-8 rounded-2xl bg-brand-coral text-white font-sans font-semibold text-lg hover:bg-[#FF4049] transition-colors";
const outlineButtonLight =
  "inline-flex items-center justify-center h-14 px-8 rounded-2xl border border-brand-white/40 text-brand-white font-sans font-semibold text-lg hover:bg-brand-white hover:text-brand-midnight transition-colors";

function Eyebrow({ children, tone = "light" }: { children: React.ReactNode; tone?: "light" | "dark" }) {
  return (
    <div className="flex items-center gap-3">
      <span className={cn("h-px w-8", tone === "light" ? "bg-brand-white/50" : "bg-brand-midnight/40")} />
      <span
        className={cn(
          "font-sans font-semibold tracking-[0.2em] uppercase text-xs md:text-sm",
          tone === "light" ? "text-brand-white/75" : "text-brand-midnight/65",
        )}
      >
        {children}
      </span>
    </div>
  );
}

export function Hero() {
  const facts = [
    pitchNightDateLabel,
    pitchNight.city,
    `${pitchNight.guests} invitados seleccionados`,
    `${pitchNight.companies} empresas seleccionadas`,
  ];

  return (
    <section className="relative bg-brand-midnight text-brand-white overflow-hidden pt-28 pb-14 md:pt-32 md:pb-20 px-4 sm:px-6 md:px-12">
      <div className="max-w-[1440px] mx-auto grid lg:grid-cols-[1.15fr_0.85fr] gap-12 lg:gap-8 items-center">
        <div className="flex flex-col gap-6 relative z-10">
          <Eyebrow>Sunset Connect presenta</Eyebrow>
          <h1 className="font-sans font-bold leading-[0.92] tracking-[-0.03em] text-[clamp(3.5rem,10vw,7.5rem)]">
            <span className="block">PITCH NIGHT</span>
            <span className="block text-brand-yellow">2027</span>
          </h1>
          <p className="font-serif italic text-3xl md:text-4xl leading-tight text-brand-white">
            Ideas que vale la pena compartir. Personas que vale la pena conocer.
          </p>
          <p className="font-sans text-lg md:text-xl text-brand-white/75 max-w-xl leading-relaxed text-balance">
            Una noche para descubrir proyectos que están transformando industrias, conocer a las personas detrás de
            ellos y crear conexiones que puedan convertirse en nuevas oportunidades.
          </p>

          <div className="flex flex-col sm:flex-row gap-4">
            <TrackedLink href="#apply" event="pitch_night_register_click" location="hero" className={primaryButton}>
              Regístrate
            </TrackedLink>
            <TrackedLink href={PITCH_HASH} location="hero" className={outlineButtonLight}>
              Aplica para presentar
            </TrackedLink>
          </div>
        </div>

        <div className="relative -mx-4 sm:mx-0 opacity-90">
          <HeroGraphic />
        </div>
      </div>

      <div className="max-w-[1440px] mx-auto mt-12 md:mt-16 border-t border-brand-white/15 pt-8 grid gap-6 md:grid-cols-[1fr_auto] md:items-end">
        <ul className="flex flex-wrap gap-x-8 gap-y-3 font-sans text-base md:text-lg font-medium text-brand-white/90">
          {facts.map((fact) => (
            <li key={fact} className="flex items-center gap-3">
              <span className="h-1.5 w-1.5 rounded-full bg-brand-yellow" aria-hidden="true" />
              {fact}
            </li>
          ))}
        </ul>
        <div className="flex flex-col gap-1 md:text-right">
          <span className="font-sans font-bold tracking-[0.25em] text-brand-coral text-sm uppercase">{pitchNight.locationLabel}</span>
          <span className="font-sans text-sm text-brand-white/60 max-w-xs md:ml-auto">
            La dirección exacta será compartida únicamente con los asistentes confirmados.
          </span>
        </div>
      </div>
    </section>
  );
}

export function About() {
  return (
    <section id="experience" className="scroll-mt-20 bg-brand-cream text-brand-midnight py-24 md:py-36 px-4 sm:px-6 md:px-12">
      <div className="max-w-[1440px] mx-auto grid lg:grid-cols-2 gap-12 lg:gap-24">
        <div className="flex flex-col gap-6">
          <Eyebrow tone="dark">La experiencia</Eyebrow>
          <h2 className="font-sans font-bold text-4xl md:text-6xl leading-[1.02] tracking-tight text-balance">
            Las grandes ideas merecen la audiencia correcta.
          </h2>
        </div>
        <div className="flex flex-col gap-6 font-sans text-lg md:text-xl leading-relaxed text-brand-midnight/80 lg:pt-14">
          <p>Creemos que detrás de cada gran proyecto hay personas, ideas y oportunidades que merecen ser descubiertas.</p>
          <p>
            Sunset Connect Pitch Night reúne a emprendedores, empresarios, ejecutivos, inversionistas, profesionales y
            creativos en un espacio diseñado para compartir proyectos, intercambiar perspectivas y generar conexiones
            valiosas.
          </p>
          <p>
            Durante una noche, seleccionaremos entre cinco y siete empresas para presentar lo que están construyendo
            ante una audiencia cuidadosamente seleccionada.
          </p>
          <p className="font-serif italic text-3xl md:text-[2.4rem] leading-[1.15] text-brand-midnight pt-4 border-t border-brand-midnight/15">
            No es una competencia. No buscamos ganadores.
          </p>
          <p>
            Queremos que cada presentación genere conversaciones, oportunidades y conexiones que continúen mucho
            después del evento.
          </p>
        </div>
      </div>
    </section>
  );
}

export function Format() {
  const items = [
    {
      figure: pitchNight.companies,
      label: "Empresas",
      color: "bg-brand-green",
      text: "Seleccionaremos entre cinco y siete empresas con propuestas interesantes, potencial de crecimiento e historias que merecen ser compartidas.",
    },
    {
      figure: String(pitchNight.pitchMinutes),
      label: "Minutos para presentar",
      color: "bg-brand-yellow",
      text: "Cada empresa tendrá cuatro minutos para presentar su proyecto, producto, tracción y visión.",
    },
    {
      figure: String(pitchNight.questionMinutes),
      label: "Minutos de preguntas",
      color: "bg-brand-coral",
      text: "Un espacio breve para preguntas y conversación con los asistentes.",
    },
    {
      figure: String(pitchNight.guests),
      label: "Invitados seleccionados",
      color: "bg-brand-orange",
      text: "Una audiencia curada de empresarios, emprendedores, ejecutivos, inversionistas, profesionales y creativos.",
    },
  ];

  return (
    <section className="bg-brand-white text-brand-midnight py-24 md:py-32 px-4 sm:px-6 md:px-12">
      <div className="max-w-[1440px] mx-auto flex flex-col gap-16 md:gap-24">
        <div className="flex flex-col gap-6 max-w-3xl">
          <Eyebrow tone="dark">El formato</Eyebrow>
          <h2 className="font-sans font-bold text-4xl md:text-6xl leading-[1.02] tracking-tight">Una noche. Cuatro cifras.</h2>
        </div>

        <ol className="grid sm:grid-cols-2 lg:grid-cols-4 gap-x-10 gap-y-14">
          {items.map((item) => (
            <li key={item.label} className="flex flex-col gap-4">
              <span className={cn("h-[5px] w-16 rounded-full", item.color)} aria-hidden="true" />
              <p className="flex flex-col">
                <span className="font-sans font-bold text-7xl md:text-8xl leading-none tracking-tight">{item.figure}</span>
                <span className="font-sans font-semibold text-xl mt-3">{item.label}</span>
              </p>
              <p className="font-sans text-base text-brand-midnight/70 leading-relaxed">{item.text}</p>
            </li>
          ))}
        </ol>

        <div className="grid lg:grid-cols-[0.9fr_1.1fr] gap-6 lg:gap-24 border-t border-brand-midnight/10 pt-12 md:pt-16">
          <h3 className="font-sans font-bold text-3xl md:text-4xl leading-tight tracking-tight">¿Qué pasa después de las presentaciones?</h3>
          <p className="font-sans text-lg md:text-xl leading-relaxed text-brand-midnight/80">
            El verdadero valor comienza después de las presentaciones. Habrá tiempo para conversar, conocer a los
            fundadores, compartir experiencias y explorar oportunidades de colaboración.
          </p>
        </div>
      </div>
    </section>
  );
}

export function FeaturedCompany() {
  const company = pitchNight.featuredCompany;
  return (
    <section id="featured" className="scroll-mt-20 bg-brand-cream text-brand-midnight py-24 md:py-32 px-4 sm:px-6 md:px-12">
      <div className="max-w-[1440px] mx-auto grid lg:grid-cols-2 gap-12 lg:gap-20 items-center">
        <div className="order-2 lg:order-1 relative rounded-[28px] bg-white aspect-[4/3] flex items-center justify-center overflow-hidden">
          <div className="absolute left-0 bottom-10 w-2/3 flex flex-col gap-3" aria-hidden="true">
            <span className="h-[5px] w-full bg-brand-green/70 rounded-r-full" />
            <span className="h-[5px] w-3/4 bg-brand-yellow/80 rounded-r-full" />
          </div>
          <div className="relative w-[70%] aspect-[2976/1440]">
            <Image src={company.logo} alt={company.name} fill sizes="(max-width: 1024px) 70vw, 35vw" className="object-contain" />
          </div>
          <span className="absolute top-6 left-6 rounded-full bg-brand-midnight text-brand-white font-sans text-xs font-semibold tracking-widest uppercase px-3 py-1.5">
            Participante confirmado
          </span>
        </div>

        <div className="order-1 lg:order-2 flex flex-col gap-6">
          <Eyebrow tone="dark">Empresa destacada</Eyebrow>
          <h2 className="font-sans font-bold text-4xl md:text-6xl leading-[1.02] tracking-tight">Conoce a Fintezia</h2>
          <div className="flex flex-col gap-5 font-sans text-lg leading-relaxed text-brand-midnight/80">
            <p>
              Fintezia es una fintech ecuatoriana que está construyendo un ecosistema financiero inteligente para
              pequeñas y medianas empresas.
            </p>
            <p>
              Su visión es transformar la manera en que las pymes acceden a información financiera, financiamiento y
              oportunidades de crecimiento.
            </p>
            <p>
              Con su primer producto de Factoring Digital, Fintezia busca conectar empresas que necesitan liquidez con
              instituciones y proveedores de financiamiento.
            </p>
            <p>
              En Pitch Night 2027, Fintezia compartirá su visión, lo que está construyendo y los desafíos de desarrollar
              soluciones financieras para las empresas de Latinoamérica.
            </p>
          </div>
          <p className="font-sans text-sm text-brand-midnight/55">
            Fintezia es una de las empresas participantes confirmadas. El evento es organizado por Sunset Connect.
          </p>
          <div>
            <a
              href={company.link}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 h-14 px-8 rounded-2xl bg-brand-midnight text-brand-white font-sans font-semibold text-lg hover:bg-brand-cobalt transition-colors"
            >
              Descubre Fintezia <span aria-hidden="true">↗</span>
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}

export function WhoShouldApply() {
  const requirements = [
    "Tener un proyecto o empresa en funcionamiento o en fase avanzada de desarrollo.",
    "Contar con un producto, servicio o propuesta de valor definida.",
    "Tener un fundador/a o representante disponible para presentar.",
    "Estar dispuesto a compartir la historia y visión del proyecto.",
    "Tener interés genuino en generar conexiones y colaborar.",
  ];
  const dotColors = ["bg-brand-green", "bg-brand-yellow", "bg-brand-coral", "bg-brand-orange", "bg-brand-cyan"];

  return (
    <section id="who" className="scroll-mt-20 bg-brand-cobalt text-brand-white py-24 md:py-32 px-4 sm:px-6 md:px-12">
      <div className="max-w-[1440px] mx-auto flex flex-col gap-16">
        <div className="grid lg:grid-cols-2 gap-8 lg:gap-24">
          <div className="flex flex-col gap-6">
            <Eyebrow>¿Quién puede aplicar?</Eyebrow>
            <h2 className="font-sans font-bold text-4xl md:text-6xl leading-[1.02] tracking-tight text-balance">
              ¿Estás construyendo algo interesante?
            </h2>
          </div>
          <div className="flex flex-col gap-5 font-sans text-lg md:text-xl leading-relaxed text-brand-white/80 lg:pt-14">
            <p>
              Buscamos empresas y startups con proyectos interesantes, productos innovadores y fundadores que tengan algo
              que compartir.
            </p>
            <p>
              No buscamos únicamente empresas que hayan levantado inversión o que tengan grandes equipos. Nos interesan
              también los proyectos emergentes que están resolviendo problemas reales y tienen una visión clara de
              crecimiento.
            </p>
          </div>
        </div>

        <div className="grid lg:grid-cols-2 gap-14 lg:gap-24 border-t border-brand-white/20 pt-12">
          <div className="flex flex-col gap-6">
            <h3 className="font-sans font-semibold tracking-widest uppercase text-sm text-brand-white/70">Sectores de interés</h3>
            <ul className="grid sm:grid-cols-2 gap-x-8 gap-y-4 font-sans text-lg">
              {INDUSTRIES.map((sector, i) => (
                <li key={sector} className="flex items-center gap-3">
                  <span className={cn("h-2 w-2 rounded-full shrink-0", dotColors[i % dotColors.length])} aria-hidden="true" />
                  {optionLabel(sector)}
                </li>
              ))}
            </ul>
          </div>
          <div className="flex flex-col gap-6">
            <h3 className="font-sans font-semibold tracking-widest uppercase text-sm text-brand-white/70">Requisitos</h3>
            <ol className="flex flex-col gap-4 font-sans text-lg">
              {requirements.map((req, i) => (
                <li key={req} className="grid grid-cols-[2rem_1fr] gap-2">
                  <span className="font-bold text-brand-yellow">{String(i + 1).padStart(2, "0")}</span>
                  <span className="text-brand-white/90">{req}</span>
                </li>
              ))}
            </ol>
            <p className="mt-2 inline-flex self-start rounded-full bg-brand-white text-brand-midnight font-sans font-semibold px-5 py-2.5">
              No es obligatorio haber levantado inversión.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

export function Apply() {
  return (
    <section id="apply" className="relative scroll-mt-16 bg-brand-cream text-brand-midnight py-24 md:py-32 px-4 sm:px-6 md:px-12">
      {/* Target for #presentar links, which open the startup application directly. */}
      <span id={PITCH_HASH.slice(1)} className="absolute top-0 scroll-mt-16" aria-hidden="true" />
      <div className="max-w-[1440px] mx-auto grid lg:grid-cols-[0.75fr_1.25fr] gap-12 lg:gap-20 items-start">
        <div className="flex flex-col gap-6 lg:sticky lg:top-28">
          <Eyebrow tone="dark">Registro</Eyebrow>
          <h2 className="font-sans font-bold text-4xl md:text-6xl leading-[1.02] tracking-tight">Reserva tu lugar.</h2>
          <p className="font-sans text-lg leading-relaxed text-brand-midnight/75">
            Cupos limitados a {pitchNight.guests} invitados. Elige cómo quieres participar.
          </p>
          <dl className="flex flex-col gap-5 font-sans text-base border-t border-brand-midnight/10 pt-6">
            <div className="flex flex-col gap-1">
              <dt className="font-semibold text-brand-midnight">Asistentes</dt>
              <dd className="text-brand-midnight/75 leading-relaxed">
                Te registras en Luma. Ahí recibes la confirmación, la ubicación exacta y los recordatorios.
              </dd>
            </div>
            <div className="flex flex-col gap-1">
              <dt className="font-semibold text-brand-midnight">Startups que quieren presentar</dt>
              <dd className="text-brand-midnight/75 leading-relaxed">
                Primero completas la aplicación aquí (cinco pasos, unos diez minutos) y después tu registro en Luma.
              </dd>
            </div>
          </dl>
          <div className="flex flex-col gap-3 font-sans text-base text-brand-midnight/75 border-t border-brand-midnight/10 pt-6">
            <p className="font-semibold text-brand-midnight">Si vas a presentar, ten a mano:</p>
            <ul className="flex flex-col gap-2">
              <li>· El logo de tu empresa (PNG, JPG o SVG)</li>
              <li>· Una foto del fundador o fundadora (JPG o PNG)</li>
              <li>· Tu presentación (pitch deck) en PDF, si la tienes (opcional)</li>
            </ul>
          </div>
        </div>
        <Registration />
      </div>
    </section>
  );
}

export function Selection() {
  const steps = [
    { title: "Aplica", text: "Envía la información de tu empresa.", color: "bg-brand-green" },
    { title: "Selección", text: "Nuestro equipo revisará las aplicaciones.", color: "bg-brand-yellow" },
    { title: "Presenta", text: "Las empresas seleccionadas recibirán una invitación para presentar en vivo.", color: "bg-brand-coral" },
  ];

  return (
    <section className="bg-brand-white text-brand-midnight py-24 md:py-32 px-4 sm:px-6 md:px-12">
      <div className="max-w-[1440px] mx-auto flex flex-col gap-16">
        <div className="grid lg:grid-cols-2 gap-8 lg:gap-24">
          <div className="flex flex-col gap-6">
            <Eyebrow tone="dark">Proceso de selección</Eyebrow>
            <h2 className="font-sans font-bold text-4xl md:text-5xl leading-[1.05] tracking-tight text-balance">
              No todas las aplicaciones llegan al escenario. Todas importan.
            </h2>
          </div>
          <p className="font-sans text-lg md:text-xl leading-relaxed text-brand-midnight/80 lg:pt-14">
            Seleccionaremos entre cinco y siete empresas considerando la calidad de su propuesta, innovación, claridad
            de negocio, potencial y valor que pueda aportar a las conversaciones de la comunidad.
          </p>
        </div>

        <ol className="grid md:grid-cols-3 gap-10 md:gap-0 relative">
          <span className="hidden md:block absolute top-6 left-6 right-[33%] h-px bg-brand-midnight/15" aria-hidden="true" />
          {steps.map((step, i) => (
            <li key={step.title} className="relative flex md:flex-col gap-5 md:pr-10">
              <span
                className={cn(
                  "relative z-10 h-12 w-12 shrink-0 rounded-full flex items-center justify-center font-sans font-bold text-lg text-brand-midnight",
                  step.color,
                )}
              >
                {i + 1}
              </span>
              <div className="flex flex-col gap-2">
                <h3 className="font-sans font-bold text-2xl">{step.title}</h3>
                <p className="font-sans text-base text-brand-midnight/70 leading-relaxed max-w-xs">{step.text}</p>
              </div>
            </li>
          ))}
        </ol>

        <p className="font-sans text-base text-brand-midnight/60 border-t border-brand-midnight/10 pt-8">
          Revisamos cada aplicación de forma individual. Contactaremos directamente a las empresas seleccionadas.
        </p>
      </div>
    </section>
  );
}

export function SaveTheDate() {
  const rows = [
    pitchNightDateLabel,
    pitchNightTimeLabel,
    pitchNight.city,
    `${pitchNight.guests} invitados seleccionados`,
    pitchNight.locationLabel,
  ];

  return (
    <section id="details" className="scroll-mt-20 bg-brand-midnight text-brand-white py-24 md:py-32 px-4 sm:px-6 md:px-12">
      <div className="max-w-[1440px] mx-auto grid lg:grid-cols-2 gap-12 lg:gap-24 items-center">
        <div className="flex flex-col gap-6">
          <Eyebrow>Detalles del evento</Eyebrow>
          <h2 className="font-sans font-bold text-5xl md:text-7xl leading-[0.98] tracking-tight">Reserva la fecha.</h2>
          <p className="font-sans text-lg text-brand-white/70 max-w-md leading-relaxed">
            La ubicación exacta se compartirá únicamente con los invitados confirmados.
          </p>
          <div>
            <TrackedLink href="#apply" event="pitch_night_register_click" location="save_the_date" className={primaryButton}>
              Regístrate
            </TrackedLink>
          </div>
        </div>

        <div className="relative rounded-[28px] bg-brand-cobalt p-8 md:p-12 overflow-hidden">
          <div className="absolute -right-6 top-8 w-1/2 flex flex-col gap-3 items-end opacity-90" aria-hidden="true">
            <span className="h-[6px] w-full bg-brand-green rounded-l-full" />
            <span className="h-[6px] w-4/5 bg-brand-yellow rounded-l-full" />
            <span className="h-[6px] w-[90%] bg-brand-coral rounded-l-full" />
            <span className="h-[6px] w-3/5 bg-brand-orange rounded-l-full" />
          </div>
          <p className="relative font-sans font-bold tracking-[0.18em] text-xs md:text-sm text-brand-white/80 max-w-[60%]">
            SUNSET CONNECT PITCH NIGHT 2027
          </p>
          <dl className="relative mt-16 md:mt-24 flex flex-col divide-y divide-brand-white/15">
            {rows.map((row, i) => (
              <div key={row} className="py-3 first:pt-0">
                <dt className="sr-only">{["Fecha", "Horario", "Ciudad", "Audiencia", "Ubicación"][i]}</dt>
                <dd
                  className={cn(
                    "font-sans",
                    i === 0 ? "text-2xl md:text-3xl font-bold" : "text-lg md:text-xl font-medium text-brand-white/90",
                    row === pitchNight.locationLabel && "uppercase tracking-[0.2em] text-brand-yellow text-base md:text-lg font-bold",
                  )}
                >
                  {row}
                </dd>
              </div>
            ))}
          </dl>
          <p className="relative mt-6 font-sans text-sm text-brand-white/70">{pitchNight.access}</p>
        </div>
      </div>
    </section>
  );
}

function SponsorTier({ title, sponsors, large }: { title: string; sponsors: Sponsor[]; large?: boolean }) {
  return (
    <div className="flex flex-col gap-5 border-t border-brand-midnight/15 pt-6">
      <h3 className="font-sans font-semibold tracking-widest uppercase text-sm text-brand-midnight/60">{title}</h3>
      {sponsors.length ? (
        <ul className="flex flex-wrap items-center gap-10">
          {sponsors.map((s) => {
            const logo = s.onDark ? (
              <span className="block rounded-2xl bg-brand-midnight p-6 transition-colors group-hover:bg-brand-cobalt">
                <span className={cn("relative block", large ? "h-40 w-52" : "h-32 w-40")}>
                  <Image src={s.logo} alt={s.name} fill className="object-contain" sizes="208px" />
                </span>
              </span>
            ) : (
              <span className={cn("relative block", large ? "h-16 w-72" : "h-12 w-40")}>
                <Image src={s.logo} alt={s.name} fill className="object-contain" sizes={large ? "288px" : "160px"} />
              </span>
            );
            return (
              <li key={s.name}>
                {s.link ? (
                  <a href={s.link} target="_blank" rel="noopener noreferrer" className="group block">
                    {logo}
                  </a>
                ) : (
                  logo
                )}
              </li>
            );
          })}
        </ul>
      ) : (
        <p className={cn("font-sans text-brand-midnight/45", large ? "text-2xl md:text-3xl font-semibold" : "text-lg")}>
          Espacio disponible
        </p>
      )}
    </div>
  );
}

export function Sponsors() {
  return (
    <section className="bg-brand-cream text-brand-midnight py-24 md:py-32 px-4 sm:px-6 md:px-12">
      <div className="max-w-[1440px] mx-auto grid lg:grid-cols-2 gap-12 lg:gap-24">
        <div className="flex flex-col gap-6">
          <Eyebrow tone="dark">Aliados</Eyebrow>
          <h2 className="font-sans font-bold text-4xl md:text-5xl leading-[1.05] tracking-tight text-balance">
            Posible gracias a quienes creen en las nuevas ideas.
          </h2>
          <p className="font-sans text-lg leading-relaxed text-brand-midnight/75">
            Sunset Connect Pitch Night cuenta con el apoyo de empresas y organizaciones que creen en el emprendimiento,
            la innovación y el valor de conectar personas.
          </p>
          <div>
            <TrackedLink
              href={pitchNight.links.becomePartner}
              event="pitch_night_partner_click"
              location="sponsors"
              className="inline-flex items-center justify-center h-14 px-8 rounded-2xl bg-brand-midnight text-brand-white font-sans font-semibold text-lg hover:bg-brand-cobalt transition-colors"
            >
              Conviértete en aliado
            </TrackedLink>
          </div>
        </div>
        <div className="flex flex-col gap-10 lg:pt-14">
          <SponsorTier title="Aliado principal" sponsors={pitchNight.sponsors.main} large />
          <SponsorTier title="Aliados de comunidad" sponsors={pitchNight.sponsors.community} />
          <SponsorTier title="Aliados de experiencia" sponsors={pitchNight.sponsors.experience} />
        </div>
      </div>
    </section>
  );
}

export function FinalCTA() {
  return (
    <section className="relative bg-brand-cobalt text-brand-white py-24 md:py-36 px-4 sm:px-6 md:px-12 overflow-hidden">
      <div className="absolute right-0 top-0 bottom-0 w-1/2 opacity-25 pointer-events-none flex flex-col justify-center gap-4 translate-x-1/4" aria-hidden="true">
        <span className="h-[6px] w-full bg-brand-coral rounded-full" />
        <span className="h-[6px] w-3/4 bg-brand-yellow rounded-full translate-x-12" />
        <span className="h-[6px] w-5/6 bg-brand-green rounded-full translate-x-4" />
      </div>
      <div className="max-w-[1440px] mx-auto flex flex-col gap-8 relative">
        <h2 className="font-sans font-bold text-4xl md:text-6xl lg:text-7xl leading-[1.02] tracking-tight max-w-4xl text-balance">
          Tu próxima conexión podría cambiarlo todo.
        </h2>
        <p className="font-sans text-xl md:text-2xl text-brand-white/80 max-w-2xl leading-relaxed text-balance">
          Ya sea que estés construyendo una empresa, explorando nuevas ideas o buscando personas que te ayuden a
          avanzar, en Sunset Connect hay un lugar para ti.
        </p>
        <div className="flex flex-col sm:flex-row gap-4 mt-4">
          <TrackedLink href="#apply" event="pitch_night_register_click" location="final_cta" className={primaryButton}>
            Regístrate
          </TrackedLink>
          <TrackedLink href={PITCH_HASH} location="final_cta" className={outlineButtonLight}>
            Aplica para presentar
          </TrackedLink>
        </div>
      </div>
    </section>
  );
}

export function PitchNightFooter() {
  const { links } = pitchNight;
  const items = [
    { label: "Pitch Night 2027", href: "#top" },
    { label: "Comunidad", href: links.community },
    { label: "Sitio web", href: links.website },
    { label: "Instagram", href: links.instagram, external: true },
    { label: "LinkedIn", href: links.linkedin, external: true },
    { label: "Contacto", href: links.contact },
    ...(links.privacyPolicy ? [{ label: "Política de privacidad", href: links.privacyPolicy }] : []),
  ];

  return (
    <footer className="bg-brand-midnight text-brand-white/70 py-16 px-4 sm:px-6 md:px-12">
      <div className="max-w-[1440px] mx-auto flex flex-col lg:flex-row justify-between gap-10 border-t border-brand-white/10 pt-12">
        <div className="flex flex-col gap-5">
          <Link href="/" className="flex items-center gap-3 text-brand-white" aria-label="Inicio de Sunset Connect">
            <span className="flex flex-col gap-[3px]" aria-hidden="true">
              <span className="h-[2px] w-6 bg-brand-green" />
              <span className="h-[2px] w-7 bg-brand-yellow translate-x-2" />
              <span className="h-[2px] w-6 bg-brand-coral" />
            </span>
            <span className="font-sans font-bold tracking-tight">Sunset Connect</span>
          </Link>
          <p className="font-serif italic text-2xl text-brand-white">Conexiones que hacen avanzar las ideas.</p>
        </div>
        <nav aria-label="Pie de página">
          <ul className="flex flex-wrap gap-x-8 gap-y-4 font-sans text-sm uppercase tracking-widest font-medium lg:justify-end lg:max-w-xl">
            {items.map((item) => (
              <li key={item.label}>
                <a
                  href={item.href}
                  className="hover:text-brand-white transition-colors"
                  {...(item.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                >
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </footer>
  );
}
