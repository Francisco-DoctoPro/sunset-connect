-- Sunset Connect Pitch Night 2027: startup applications, internal review rubric
-- and private file storage.
--
-- Access model:
--   * Visitors never talk to this table directly. Applications are validated and
--     inserted by the Next.js server using the service role key.
--   * RLS is enabled with no policies for anon/authenticated, and their table
--     privileges are revoked, so the public API can neither read nor write rows.
--   * Files live in a private bucket; uploads use short-lived signed upload URLs
--     issued by the server. Nothing is readable through public URLs.

-- ---------------------------------------------------------------------------
-- Applications
-- ---------------------------------------------------------------------------

create table if not exists public.pitch_night_applications (
  id uuid primary key default gen_random_uuid(),
  -- Client-generated id for the submission attempt. Makes retries idempotent and
  -- names the storage folder that holds this application's files.
  submission_id uuid not null unique,

  -- Step 1: founder
  founder_name text not null check (char_length(founder_name) between 2 and 120),
  founder_email text not null check (founder_email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$' and char_length(founder_email) <= 254),
  phone text not null check (char_length(phone) between 6 and 40),
  linkedin_url text not null check (char_length(linkedin_url) <= 300),
  founder_role text not null check (char_length(founder_role) between 2 and 120),
  location text not null check (char_length(location) between 2 and 120),

  -- Step 2: company
  company_name text not null check (char_length(company_name) between 1 and 120),
  website text check (char_length(website) <= 300),
  company_linkedin text check (char_length(company_linkedin) <= 300),
  industry text[] not null check (
    cardinality(industry) between 1 and 10
    and industry <@ array[
      'Artificial Intelligence & Technology', 'Fintech & Financial Services',
      'Sustainability & Climate', 'Consumer Brands', 'Fashion & Creative Industries',
      'Healthtech', 'Food & Agritech', 'Education', 'Enterprise Solutions',
      'Other innovative businesses'
    ]
  ),
  founded_year smallint not null check (founded_year between 1900 and 2027),
  operating_markets text not null check (char_length(operating_markets) between 2 and 300),
  team_size text not null check (team_size in ('Solo founder', '2–5', '6–10', '11–25', '26–50', '50+')),

  -- Step 3: business
  problem text not null check (char_length(problem) between 1 and 2000),
  solution text not null check (char_length(solution) between 1 and 2000),
  target_customer text not null check (char_length(target_customer) between 1 and 2000),
  differentiation text not null check (char_length(differentiation) between 1 and 2000),
  business_model text not null check (char_length(business_model) between 1 and 2000),
  stage text not null check (stage in (
    'Idea / Research', 'Prototype', 'MVP', 'Early Traction', 'Revenue Generating', 'Scaling'
  )),

  -- Step 4: traction
  customer_status text not null check (customer_status in (
    'No customers yet', 'Pilot customers', 'Paying customers', 'Enterprise customers'
  )),
  customer_count integer not null check (customer_count between 0 and 1000000000),
  monthly_revenue_range text check (monthly_revenue_range in (
    'Pre-revenue', 'Under $1,000', '$1,000–$5,000', '$5,000–$10,000',
    '$10,000–$50,000', 'Over $50,000', 'Prefer not to disclose'
  )),
  funding_stage text not null check (funding_stage in (
    'No', 'Angel investment', 'Pre-seed', 'Seed', 'Series A or later', 'Other'
  )),
  achievements text not null check (char_length(achievements) between 1 and 2000),
  needs text[] not null check (
    cardinality(needs) between 1 and 9
    and needs <@ array[
      'Investment', 'Strategic partnerships', 'New customers', 'Distribution partners',
      'Talent / Hiring', 'Mentorship', 'Media exposure', 'International expansion', 'Other'
    ]
  ),
  expected_value text not null check (char_length(expected_value) between 1 and 2000),

  -- Step 5: pitch
  reason_to_pitch text not null check (char_length(reason_to_pitch) between 1 and 2000),
  main_message text not null check (char_length(main_message) between 1 and 2000),
  desired_connections text not null check (char_length(desired_connections) between 1 and 2000),
  -- Storage object paths inside the private bucket (not URLs). Generate a
  -- short-lived signed URL from the dashboard or an admin tool to open them.
  pitch_deck_path text,
  company_logo_path text not null,
  founder_photo_path text not null,
  pitch_video_url text check (char_length(pitch_video_url) <= 300),
  can_attend boolean not null,
  representative text not null check (char_length(representative) between 2 and 200),
  additional_notes text check (char_length(additional_notes) <= 2000),

  -- Consent record
  accuracy_consent boolean not null check (accuracy_consent),
  privacy_consent boolean not null check (privacy_consent),
  contact_consent boolean not null check (contact_consent),
  marketing_consent boolean not null default false,
  consent_version text not null,
  consent_recorded_at timestamptz not null default now(),

  -- Anti-abuse: HMAC of the client IP, never the raw address
  ip_hash text,

  -- Internal review (never exposed publicly)
  status text not null default 'New Application' check (status in (
    'New Application', 'Under Review', 'Shortlisted', 'Selected', 'Waitlisted', 'Rejected'
  )),
  score_innovation smallint check (score_innovation between 0 and 20),
  score_problem_solution smallint check (score_problem_solution between 0 and 15),
  score_traction smallint check (score_traction between 0 and 15),
  score_business_model smallint check (score_business_model between 0 and 10),
  score_growth_potential smallint check (score_growth_potential between 0 and 15),
  score_founder_team smallint check (score_founder_team between 0 and 10),
  score_audience_value smallint check (score_audience_value between 0 and 10),
  score_pitch_quality smallint check (score_pitch_quality between 0 and 5),
  internal_score smallint generated always as (
    coalesce(score_innovation, 0) + coalesce(score_problem_solution, 0)
    + coalesce(score_traction, 0) + coalesce(score_business_model, 0)
    + coalesce(score_growth_potential, 0) + coalesce(score_founder_team, 0)
    + coalesce(score_audience_value, 0) + coalesce(score_pitch_quality, 0)
  ) stored,
  internal_notes text,
  decision_reason text,
  reviewed_at timestamptz,

  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

comment on table public.pitch_night_applications is
  'Pitch Night 2027 startup applications. Internal fields (status, score_*, internal_score, internal_notes, decision_reason) are for the Sunset Connect team only.';

-- One application per founder email + company. Case-insensitive.
create unique index if not exists pitch_night_applications_email_company_key
  on public.pitch_night_applications (lower(founder_email), lower(company_name));

create index if not exists pitch_night_applications_status_idx
  on public.pitch_night_applications (status, internal_score desc);

create index if not exists pitch_night_applications_ip_recent_idx
  on public.pitch_night_applications (ip_hash, created_at desc);

-- Keep updated_at / reviewed_at current when the team edits a row.
create or replace function public.pitch_night_applications_touch()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := now();
  -- Generated columns are not computed yet in a BEFORE trigger, so compare the
  -- individual scores rather than internal_score.
  if new.status is distinct from old.status
     or (new.score_innovation, new.score_problem_solution, new.score_traction,
         new.score_business_model, new.score_growth_potential, new.score_founder_team,
         new.score_audience_value, new.score_pitch_quality)
        is distinct from
        (old.score_innovation, old.score_problem_solution, old.score_traction,
         old.score_business_model, old.score_growth_potential, old.score_founder_team,
         old.score_audience_value, old.score_pitch_quality) then
    new.reviewed_at := now();
  end if;
  return new;
end;
$$;

drop trigger if exists pitch_night_applications_touch on public.pitch_night_applications;
create trigger pitch_night_applications_touch
  before update on public.pitch_night_applications
  for each row execute function public.pitch_night_applications_touch();

-- Lock the table down for the public API roles.
alter table public.pitch_night_applications enable row level security;
alter table public.pitch_night_applications force row level security;
revoke all on table public.pitch_night_applications from anon, authenticated;

-- ---------------------------------------------------------------------------
-- Review rubric (reference data for the team / a future admin view)
-- ---------------------------------------------------------------------------

create table if not exists public.pitch_night_rubric (
  score_column text primary key,
  criterion text not null,
  max_points smallint not null,
  sort_order smallint not null
);

insert into public.pitch_night_rubric (score_column, criterion, max_points, sort_order) values
  ('score_innovation',        'Innovación y diferenciación',              20, 1),
  ('score_problem_solution',  'Problema y solución',                      15, 2),
  ('score_traction',          'Tracción y validación',                    15, 3),
  ('score_business_model',    'Modelo de negocio',                        10, 4),
  ('score_growth_potential',  'Potencial de crecimiento',                 15, 5),
  ('score_founder_team',      'Calidad del founder y equipo',             10, 6),
  ('score_audience_value',    'Valor para la audiencia de Sunset Connect', 10, 7),
  ('score_pitch_quality',     'Claridad y calidad del pitch',              5, 8)
on conflict (score_column) do update
  set criterion = excluded.criterion, max_points = excluded.max_points, sort_order = excluded.sort_order;

alter table public.pitch_night_rubric enable row level security;
revoke all on table public.pitch_night_rubric from anon, authenticated;

-- Compact board for reviewing applications. security_invoker keeps RLS in force
-- for whoever queries it, so it is just as private as the base table.
create or replace view public.pitch_night_review_board
with (security_invoker = true) as
select
  id,
  created_at,
  status,
  internal_score,
  (score_innovation is not null and score_problem_solution is not null
    and score_traction is not null and score_business_model is not null
    and score_growth_potential is not null and score_founder_team is not null
    and score_audience_value is not null and score_pitch_quality is not null) as fully_scored,
  company_name,
  founder_name,
  founder_email,
  stage,
  customer_status,
  funding_stage,
  industry,
  can_attend,
  decision_reason,
  internal_notes
from public.pitch_night_applications;

revoke all on table public.pitch_night_review_board from anon, authenticated;

-- ---------------------------------------------------------------------------
-- Private storage for decks, logos and founder photos
-- ---------------------------------------------------------------------------

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'pitch-night-applications',
  'pitch-night-applications',
  false,
  15728640, -- 15 MB, the pitch deck limit; logos/photos are capped lower by the server
  array['application/pdf', 'image/png', 'image/jpeg', 'image/svg+xml']
)
on conflict (id) do update
  set public = false,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

-- No storage.objects policies are created for this bucket: anon and authenticated
-- users cannot list, read, update or delete its files. Uploads only succeed through
-- signed upload URLs issued by the server, and the team reads files via the
-- dashboard or service role.
