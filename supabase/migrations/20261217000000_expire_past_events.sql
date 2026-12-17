create extension if not exists pg_cron;

delete from public.events
where (date + end_time) < (now() at time zone 'Asia/Ho_Chi_Minh') - interval '10 days';

select cron.schedule(
  'delete-expired-events',
  '0 18 * * *',
  $job$
    delete from public.events
    where (date + end_time) < (now() at time zone 'Asia/Ho_Chi_Minh') - interval '10 days';
  $job$
);
