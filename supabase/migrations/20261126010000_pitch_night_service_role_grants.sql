-- Newer Supabase projects do not grant API roles access to new tables by default.
-- The Next.js server talks to these objects with the service role, so grant it
-- explicitly. anon and authenticated stay without any privileges.

grant select, insert, update, delete on table public.pitch_night_applications to service_role;
grant select, insert, update, delete on table public.pitch_night_rubric to service_role;
grant select on table public.pitch_night_review_board to service_role;
