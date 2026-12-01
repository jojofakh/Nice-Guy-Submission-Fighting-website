-- Starting data: the same accounts, timetable, announcements and attendance
-- history the React prototype used as mock data. Every demo password is ngsf2026.

INSERT INTO profiles (email, password_hash, full_name, role, created_at, birth_date, phone,
                      emergency_contact_name, emergency_contact_phone) VALUES
  ('alex@ngsf.com',   crypt('ngsf2026', gen_salt('bf')), 'Alex Kim',     'admin',  '2023-01-09T15:00:00Z', '1988-04-17', '(812) 555-0100', 'Dana Kim',     '(812) 555-0101'),
  ('jordan@ngsf.com', crypt('ngsf2026', gen_salt('bf')), 'Jordan Davis', 'member', '2024-03-12T18:30:00Z', '1999-09-02', '(812) 555-0142', 'Casey Davis', '(812) 555-0143');

INSERT INTO profiles (email, password_hash, full_name, created_at) VALUES
  ('maya@example.com',   crypt('ngsf2026', gen_salt('bf')), 'Maya Thompson', '2023-08-02T17:00:00Z'),
  ('chris@example.com',  crypt('ngsf2026', gen_salt('bf')), 'Chris Bennett', '2025-01-20T17:00:00Z'),
  ('sam@example.com',    crypt('ngsf2026', gen_salt('bf')), 'Sam Rivera',    '2025-06-14T17:00:00Z'),
  ('taylor@example.com', crypt('ngsf2026', gen_salt('bf')), 'Taylor Morgan', '2022-11-05T17:00:00Z'),
  ('ethan@example.com',  crypt('ngsf2026', gen_salt('bf')), 'Ethan Brooks',  '2026-02-09T17:00:00Z'),
  ('priya@example.com',  crypt('ngsf2026', gen_salt('bf')), 'Priya Patel',   '2025-09-30T17:00:00Z');

-- Same timetable as src/lib/schedule.ts. Wednesday 5:00 PM Kickboxing starts cancelled.
INSERT INTO classes (day, starts_at, name, tags, label, status) VALUES
  (1, '11:30', 'Jiu Jitsu',           '{jiu-jitsu}',          NULL,            'scheduled'),
  (1, '17:00', 'Jiu Jitsu',           '{jiu-jitsu}',          NULL,            'scheduled'),
  (1, '18:30', 'Kids Jiu Jitsu',      '{kids,jiu-jitsu}',     NULL,            'scheduled'),
  (1, '18:30', 'MMA',                 '{mma}',                'Fighters only', 'scheduled'),
  (2, '11:30', 'Jiu Jitsu',           '{jiu-jitsu}',          NULL,            'scheduled'),
  (2, '17:00', 'Jiu Jitsu',           '{jiu-jitsu}',          NULL,            'scheduled'),
  (2, '17:00', 'Kickboxing',          '{kickboxing}',         'Mat 2',         'scheduled'),
  (2, '18:30', 'Wrestling',           '{wrestling}',          NULL,            'scheduled'),
  (3, '06:00', 'Jiu Jitsu',           '{jiu-jitsu}',          NULL,            'scheduled'),
  (3, '11:30', 'Jiu Jitsu',           '{jiu-jitsu}',          NULL,            'scheduled'),
  (3, '17:00', 'Kickboxing',          '{kickboxing}',         'Hard sparring', 'cancelled'),
  (3, '17:00', 'Beginner Jiu Jitsu',  '{beginner,jiu-jitsu}', 'Mat 2',         'scheduled'),
  (3, '18:30', 'Kids Jiu Jitsu',      '{kids,jiu-jitsu}',     NULL,            'scheduled'),
  (3, '18:30', 'MMA',                 '{mma}',                'Fighters only', 'scheduled'),
  (4, '11:30', 'Jiu Jitsu',           '{jiu-jitsu}',          NULL,            'scheduled'),
  (4, '17:00', 'Jiu Jitsu',           '{jiu-jitsu}',          NULL,            'scheduled'),
  (4, '18:30', 'Beginner Kickboxing', '{beginner,kickboxing}', NULL,           'scheduled'),
  (5, '17:00', 'MMA',                 '{mma}',                NULL,            'scheduled'),
  (5, '18:30', 'Kids Jiu Jitsu',      '{kids,jiu-jitsu}',     NULL,            'scheduled'),
  (5, '18:30', 'Beginner Jiu Jitsu',  '{beginner,jiu-jitsu}', 'Mat 2',         'scheduled'),
  (6, '09:00', 'Kickboxing',          '{kickboxing}',         NULL,            'scheduled'),
  (6, '10:00', 'Open Mat',            '{open-mat}',           NULL,            'scheduled'),
  (7, '09:00', 'Kickboxing',          '{kickboxing}',         NULL,            'scheduled'),
  (7, '10:00', 'Open Mat',            '{open-mat}',           NULL,            'scheduled');

INSERT INTO announcements (title, body, category, published_at) VALUES
  ('Gym closed for Thanksgiving',
   'The gym will be closed Thursday, November 26. Regular classes resume Friday evening. Enjoy the holiday with your family!',
   'closure', now() - interval '2 days'),
  ('Wednesday Kickboxing class update',
   'Wednesday''s 5:00 PM Kickboxing class is cancelled while the mats are replaced. Members are welcome at Open Mat on Saturday.',
   'schedule', now() - interval '9 days'),
  ('Fall Grappling Tournament',
   'Registration is open for the regional tournament on November 21. Speak with a coach to join the team and get your weigh-in details.',
   'tournament', now() - interval '18 days'),
  ('New early-morning Jiu Jitsu',
   'We added a 6:00 AM Jiu Jitsu class every Wednesday for members who train before work. All levels welcome.',
   'general', now() - interval '34 days');

-- About ten weeks of history. Each member has regular training days; on those
-- days they attend the first scheduled class. Alex (the admin) recorded it.
WITH regulars (email, days) AS (VALUES
  ('jordan@ngsf.com',    '{1,3,6}'::int[]),
  ('maya@example.com',   '{1,2,4}'),
  ('chris@example.com',  '{2,4,6}'),
  ('sam@example.com',    '{3,5}'),
  ('taylor@example.com', '{1,3,5,6}'),
  ('ethan@example.com',  '{4,7}'),
  ('priya@example.com',  '{2,6}')
),
past_days AS (
  SELECT ((now() AT TIME ZONE 'America/Chicago')::date - n) AS class_date
  FROM generate_series(1, 70) AS n
),
first_class AS (
  SELECT DISTINCT ON (day) id, day FROM classes
  WHERE status = 'scheduled'
  ORDER BY day, starts_at
)
INSERT INTO attendance (member_id, class_id, class_date, recorded_at, recorded_by)
SELECT p.id, fc.id, d.class_date,
       (d.class_date + time '23:00') AT TIME ZONE 'UTC',
       (SELECT id FROM profiles WHERE email = 'alex@ngsf.com')
FROM past_days d
JOIN first_class fc ON fc.day = extract(isodow FROM d.class_date)
JOIN regulars r ON fc.day = ANY (r.days)
JOIN profiles p ON p.email = r.email;
