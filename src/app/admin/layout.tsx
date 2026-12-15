import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Panel privado — Sunset Connect",
  robots: { index: false, follow: false },
};

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return <div className="min-h-screen flex-1 bg-brand-cream text-brand-midnight">{children}</div>;
}
