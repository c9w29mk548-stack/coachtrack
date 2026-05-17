-- CoachTrack Supabase Schema
-- Run this in your Supabase SQL Editor

-- Clients table
create table clients (
  id uuid default gen_random_uuid() primary key,
  created_at timestamp with time zone default now(),
  name text not null,
  goal text not null check (goal in ('bulk', 'cut', 'maintain')),
  notes text,
  avatar_color text default '#6c63ff'
);

-- Weight logs
create table weight_logs (
  id uuid default gen_random_uuid() primary key,
  created_at timestamp with time zone default now(),
  client_id uuid references clients(id) on delete cascade,
  date date not null,
  weight_kg numeric(5,2) not null,
  body_fat_pct numeric(4,1)
);

-- Measurements
create table measurements (
  id uuid default gen_random_uuid() primary key,
  created_at timestamp with time zone default now(),
  client_id uuid references clients(id) on delete cascade,
  date date not null,
  waist_cm numeric(5,1),
  chest_cm numeric(5,1),
  arms_cm numeric(5,1),
  hips_cm numeric(5,1),
  thighs_cm numeric(5,1)
);

-- Workout logs
create table workout_logs (
  id uuid default gen_random_uuid() primary key,
  created_at timestamp with time zone default now(),
  client_id uuid references clients(id) on delete cascade,
  date date not null,
  exercise text not null,
  sets integer not null,
  reps integer not null,
  weight_kg numeric(6,2) default 0,
  is_pb boolean default false,
  notes text
);

-- Nutrition logs
create table nutrition_logs (
  id uuid default gen_random_uuid() primary key,
  created_at timestamp with time zone default now(),
  client_id uuid references clients(id) on delete cascade,
  date date not null,
  calories integer,
  protein_g integer,
  carbs_g integer,
  fats_g integer
);

-- Lifestyle logs
create table lifestyle_logs (
  id uuid default gen_random_uuid() primary key,
  created_at timestamp with time zone default now(),
  client_id uuid references clients(id) on delete cascade,
  date date not null,
  sleep_hours numeric(3,1),
  steps integer,
  water_litres numeric(3,1)
);

-- Weekly check-ins
create table checkins (
  id uuid default gen_random_uuid() primary key,
  created_at timestamp with time zone default now(),
  client_id uuid references clients(id) on delete cascade,
  date date not null,
  weight_kg numeric(5,2),
  adherence_pct integer,
  avg_calories integer,
  avg_protein_g integer,
  notes text,
  photo_url text
);

-- Enable Row Level Security (optional – remove if no auth)
-- alter table clients enable row level security;

-- Indexes for performance
create index on weight_logs(client_id, date desc);
create index on workout_logs(client_id, date desc);
create index on nutrition_logs(client_id, date desc);
create index on lifestyle_logs(client_id, date desc);
create index on checkins(client_id, date desc);
