import { config } from "@/data/config";

export type Sponsor = { name: string; logo: string; link?: string };

export const pitchNight = {
  name: "Sunset Connect Pitch Night 2027",
  // Event times in Ecuador (UTC-5). Everything on the page is derived from these.
  startsAt: "2027-01-21T18:30:00-05:00",
  endsAt: "2027-01-21T22:00:00-05:00",
  timeZone: "America/Guayaquil",
  city: "Cuenca, Ecuador",
  locationLabel: "Ubicación secreta",
  // Stays null on the public page. Shared only with confirmed guests.
  venue: null as string | null,
  guests: 50,
  companies: "5–7",
  pitchMinutes: 4,
  questionMinutes: 3,
  access: "Acceso gratuito con aplicación y confirmación previas.",
  // Keep false until the privacy policy is published (links.privacyPolicy).
  applicationsOpen: false,

  featuredCompany: {
    name: "Fintezia",
    logo: "/images/logo-fintezia.png",
    link: "https://www.fintezia.com/",
  },

  // Only list sponsors once they have authorized it. Empty tiers render as open slots.
  sponsors: {
    main: [] as Sponsor[],
    community: [] as Sponsor[],
    experience: [] as Sponsor[],
  },

  links: {
    becomePartner: `mailto:${config.social.email}?subject=${encodeURIComponent("Pitch Night 2027 — Alianza")}`,
    joinCommunity: "/",
    website: "/",
    community: "/directorio",
    instagram: config.social.instagram,
    linkedin: config.social.linkedin,
    contact: `mailto:${config.social.email}`,
    // Set once a privacy policy is published. The footer link is hidden while null.
    privacyPolicy: null as string | null,
  },
};

const eventDate = new Date(pitchNight.startsAt);
const eventEnd = new Date(pitchNight.endsAt);

// "21 de enero de 2027"
export const pitchNightDayLabel = new Intl.DateTimeFormat("es-EC", {
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: pitchNight.timeZone,
}).format(eventDate);

const weekday = new Intl.DateTimeFormat("es-EC", { weekday: "long", timeZone: pitchNight.timeZone }).format(eventDate);

// "Jueves 21 de enero de 2027"
export const pitchNightDateLabel = `${weekday.charAt(0).toUpperCase()}${weekday.slice(1)} ${pitchNightDayLabel}`;

const timeFormat = new Intl.DateTimeFormat("es-EC", {
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
  timeZone: pitchNight.timeZone,
});

export const pitchNightTimeLabel = `${timeFormat.format(eventDate)} – ${timeFormat.format(eventEnd)}`;
