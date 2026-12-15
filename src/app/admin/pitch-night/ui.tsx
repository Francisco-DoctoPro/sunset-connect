export function Logo({ url, name, size = "h-14 w-14" }: { url?: string; name: string; size?: string }) {
  return url ? (
    // Signed URLs expire, so skip next/image caching and remote pattern config.
    // eslint-disable-next-line @next/next/no-img-element
    <img src={url} alt={`Logo de ${name}`} className={`${size} rounded-xl border border-brand-midnight/10 bg-white object-contain p-1`} />
  ) : (
    <div className={`${size} flex items-center justify-center rounded-xl bg-brand-midnight/5 font-semibold text-brand-midnight/40`}>
      {name.slice(0, 1).toUpperCase()}
    </div>
  );
}

// Applicant-supplied URLs are only rendered as links when they are plain http(s).
export function safeHref(value: string | null | undefined) {
  if (!value) return null;
  try {
    const url = new URL(value);
    return url.protocol === "https:" || url.protocol === "http:" ? url.toString() : null;
  } catch {
    return null;
  }
}

export function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="rounded-2xl border border-brand-midnight/10 bg-white p-5 md:p-6">
      <h2 className="text-xs font-semibold uppercase tracking-[0.18em] text-brand-midnight/50">{title}</h2>
      <dl className="mt-4 grid gap-x-6 gap-y-4 sm:grid-cols-2">{children}</dl>
    </section>
  );
}

export function Field({
  label,
  children,
  wide = false,
}: {
  label: string;
  children: React.ReactNode;
  wide?: boolean;
}) {
  const empty = children === null || children === undefined || children === "";
  return (
    <div className={wide ? "sm:col-span-2" : undefined}>
      <dt className="text-xs font-medium text-brand-midnight/55">{label}</dt>
      <dd className={`mt-1 whitespace-pre-line break-words ${empty ? "text-brand-midnight/35" : ""}`}>
        {empty ? "—" : children}
      </dd>
    </div>
  );
}

export function ExternalLink({ href, children }: { href: string | null; children: React.ReactNode }) {
  if (!href) return <>{children}</>;
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className="text-brand-cobalt underline-offset-2 hover:underline">
      {children}
    </a>
  );
}
