import { config } from "@/data/config";

export type Sponsor = { name: string; logo: string; link?: string };

export const pitchNight = {
  name: "Sunset Connect Pitch Night 2027",
  // Event times in Ecuador (UTC-5). Everything on the page is derived from these.
  startsAt: "2027-01-21T18:30:00-05:00",
  endsAt: "2027-01-21T22:00:00-05:00",
  timeZone: "America/Guayaquil",
  city: "Cuenca, Ecuador",
  locationLabel: "Secret Location",
  // Stays null on the public page. Shared only with confirmed guests.
  venue: null as string | null,
  guests: 50,
  companies: "5–7",
  pitchMinutes: 4,
  questionMinutes: 3,
  access: "Free access with prior application and confirmation.",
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
    becomePartner: `mailto:${config.social.email}?subject=${encodeURIComponent("Pitch Night 2027 — Partnership")}`,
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

export const pitchNightDateLabel = new Intl.DateTimeFormat("en-US", {
  weekday: "long",
  month: "long",
  day: "numeric",
  year: "numeric",
  timeZone: pitchNight.timeZone,
}).format(eventDate);

const timeFormat = new Intl.DateTimeFormat("en-GB", {
  hour: "2-digit",
  minute: "2-digit",
  timeZone: pitchNight.timeZone,
});

export const pitchNightTimeLabel = `${timeFormat.format(eventDate)} – ${timeFormat.format(eventEnd)}`;
