import type { Metadata } from "next";
import { pitchNight, pitchNightDateLabel } from "@/data/pitchNight";
import { PitchNightHeader, PitchNightView } from "@/components/pitch-night/client";
import {
  About,
  Apply,
  FeaturedCompany,
  FinalCTA,
  Format,
  Hero,
  PitchNightFooter,
  SaveTheDate,
  Selection,
  Sponsors,
  WhoShouldApply,
} from "@/components/pitch-night/sections";

const title = "Pitch Night 2027 — Sunset Connect";
const description = `Ideas que vale la pena compartir. Personas que vale la pena conocer. ${pitchNightDateLabel}, ${pitchNight.city}. Regístrate o aplica para presentar tu startup ante ${pitchNight.guests} invitados seleccionados.`;

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/pitch-night" },
  openGraph: {
    title,
    description,
    url: "/pitch-night",
    siteName: "Sunset Connect",
    type: "website",
    locale: "es_EC",
  },
  twitter: { card: "summary_large_image", title, description },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "Event",
  name: pitchNight.name,
  description,
  startDate: pitchNight.startsAt,
  endDate: pitchNight.endsAt,
  eventStatus: "https://schema.org/EventScheduled",
  eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
  isAccessibleForFree: true,
  location: {
    "@type": "Place",
    name: pitchNight.locationLabel,
    address: { "@type": "PostalAddress", addressLocality: "Cuenca", addressCountry: "EC" },
  },
  organizer: { "@type": "Organization", name: "Sunset Connect" },
};

export default function PitchNightPage() {
  return (
    <div id="top" className="bg-brand-midnight">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />
      <PitchNightView />
      <PitchNightHeader />
      <main>
        <Hero />
        <About />
        <Format />
        <FeaturedCompany />
        <WhoShouldApply />
        <Apply />
        <Selection />
        <SaveTheDate />
        <Sponsors />
        <FinalCTA />
      </main>
      <PitchNightFooter />
    </div>
  );
}
