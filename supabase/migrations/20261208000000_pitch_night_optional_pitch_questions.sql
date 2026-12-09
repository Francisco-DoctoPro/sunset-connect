-- The application form no longer asks these three questions. Keep the columns
-- (and any answers already received) but stop requiring them.
alter table public.pitch_night_applications
  alter column reason_to_pitch drop not null,
  alter column main_message drop not null,
  alter column desired_connections drop not null;
