// Provider-agnostic event tracking. Forwards to whichever analytics tool is loaded
// on the page (Google Tag Manager/GA4, Plausible, Vercel Analytics) and is a no-op
// when none is. Only send coarse, non-identifying properties: never names, emails,
// company details, revenue or anything typed into a form.

export type PitchNightEvent =
  | "pitch_night_view"
  | "pitch_night_apply_click"
  | "pitch_night_register_click"
  | "pitch_night_role_select"
  | "pitch_night_luma_click"
  | "pitch_night_form_start"
  | "pitch_night_form_step"
  | "pitch_night_form_submit"
  | "pitch_night_form_error"
  | "pitch_night_partner_click";

type Props = Record<string, string | number | boolean>;

type AnalyticsWindow = Window & {
  dataLayer?: Record<string, unknown>[];
  gtag?: (command: "event", name: string, props?: Props) => void;
  plausible?: (name: string, options?: { props?: Props }) => void;
  va?: (event: "event", payload: { name: string; data?: Props }) => void;
};

export function track(event: PitchNightEvent, props: Props = {}) {
  if (typeof window === "undefined") return;
  const w = window as AnalyticsWindow;
  try {
    w.dataLayer?.push({ event, ...props });
    w.gtag?.("event", event, props);
    w.plausible?.(event, { props });
    w.va?.("event", { name: event, data: props });
  } catch {
    // Analytics must never break the page.
  }
}
