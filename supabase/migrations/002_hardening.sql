-- Idempotência de webhooks Stripe
create table if not exists processed_stripe_events (
  event_id     text primary key,
  processed_at timestamptz default now()
);

-- Evita matrículas duplicadas no mesmo curso
create unique index if not exists enrollments_student_course_uidx
  on enrollments (student_id, course);

-- RLS: clientes anon/authenticated não acessam dados diretamente
-- (a API usa service role, que bypassa RLS)
alter table students enable row level security;
alter table enrollments enable row level security;
alter table payments enable row level security;
alter table churn_alerts enable row level security;
alter table error_logs enable row level security;
alter table processed_stripe_events enable row level security;

-- Policies explícitas: negar acesso via anon key
do $$ begin
  if not exists (select 1 from pg_policies where tablename = 'students' and policyname = 'deny_all_students') then
    create policy deny_all_students on students for all using (false) with check (false);
  end if;
  if not exists (select 1 from pg_policies where tablename = 'enrollments' and policyname = 'deny_all_enrollments') then
    create policy deny_all_enrollments on enrollments for all using (false) with check (false);
  end if;
  if not exists (select 1 from pg_policies where tablename = 'payments' and policyname = 'deny_all_payments') then
    create policy deny_all_payments on payments for all using (false) with check (false);
  end if;
  if not exists (select 1 from pg_policies where tablename = 'churn_alerts' and policyname = 'deny_all_churn') then
    create policy deny_all_churn on churn_alerts for all using (false) with check (false);
  end if;
  if not exists (select 1 from pg_policies where tablename = 'error_logs' and policyname = 'deny_all_errors') then
    create policy deny_all_errors on error_logs for all using (false) with check (false);
  end if;
  if not exists (select 1 from pg_policies where tablename = 'processed_stripe_events' and policyname = 'deny_all_events') then
    create policy deny_all_events on processed_stripe_events for all using (false) with check (false);
  end if;
end $$;
