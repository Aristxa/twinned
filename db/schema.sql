-- Twinned schema. Safe to run repeatedly.
create extension if not exists pg_trgm;

create table if not exists cities (
  id          integer primary key,          -- GeoNames id
  name        text not null,
  ascii       text not null,
  region      text,
  country     char(2) not null,
  country_name text not null,
  lat         double precision not null,
  lng         double precision not null,
  population  integer not null default 0
);
create index if not exists cities_ascii_trgm on cities using gin (lower(ascii) gin_trgm_ops);
create index if not exists cities_country on cities (country);

-- One card per person. "self_*" is what Spotify shows YOUR twin about you;
-- "twin_*" is what Spotify showed you about your twin.
create table if not exists cards (
  id              uuid primary key default gen_random_uuid(),
  token_hash      text not null unique,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now(),

  self_city_id    integer not null references cities(id),
  self_age        smallint not null check (self_age between 18 and 99),
  self_sign       text not null,
  self_time       text,
  self_joined     smallint,

  twin_city_id    integer not null references cities(id),
  twin_age        smallint not null check (twin_age between 18 and 99),
  twin_sign       text not null,
  twin_time       text,
  twin_joined     smallint,

  connection      text,         -- the "what you have in common" line, normalised
  gift_song       text,         -- song Spotify gifted you from your twin's top tracks

  nickname        text,
  contact         text,         -- only revealed after both confirm
  public_board    boolean not null default false,
  near_twins      boolean not null default true
);
create index if not exists cards_self_city on cards (self_city_id);
create index if not exists cards_twin_city on cards (twin_city_id);

create table if not exists artists (
  id        bigint primary key,     -- Deezer artist id
  name      text not null,
  picture   text
);

create table if not exists card_artists (
  card_id   uuid not null references cards(id) on delete cascade,
  artist_id bigint not null references artists(id),
  rank      smallint not null,
  primary key (card_id, artist_id)
);
create index if not exists card_artists_artist on card_artists (artist_id);

-- A pair of cards that matched as Spotify twins. a_id < b_id.
create table if not exists matches (
  a_id        uuid not null references cards(id) on delete cascade,
  b_id        uuid not null references cards(id) on delete cascade,
  score       real not null,
  a_confirmed boolean not null default false,
  b_confirmed boolean not null default false,
  a_seen      boolean not null default false,
  b_seen      boolean not null default false,
  created_at  timestamptz not null default now(),
  primary key (a_id, b_id),
  check (a_id < b_id)
);
create index if not exists matches_b on matches (b_id);

-- Near-twin "waves": contact is shown once both people wave at each other.
create table if not exists waves (
  from_id    uuid not null references cards(id) on delete cascade,
  to_id      uuid not null references cards(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (from_id, to_id)
);
create index if not exists waves_to on waves (to_id);

alter table matches add column if not exists rejected boolean not null default false;

-- Compliance: explicit share opt-in, abuse reports/blocks, creation rate limit.
alter table cards add column if not exists shared boolean not null default false;
alter table cards add column if not exists ip_hash text;
create index if not exists cards_ip_hash on cards (ip_hash, created_at);
create table if not exists blocks (
  from_id    uuid not null references cards(id) on delete cascade,
  to_id      uuid not null references cards(id) on delete cascade,
  reason     text,
  reported   boolean not null default false,
  created_at timestamptz not null default now(),
  primary key (from_id, to_id)
);

-- The card shows "Joined Spotify: February 2025": month makes matching far sharper.
alter table cards add column if not exists self_joined_month smallint check (self_joined_month between 1 and 12);
alter table cards add column if not exists twin_joined_month smallint check (twin_joined_month between 1 and 12);

-- Usage counts: how a card was filled in (null = before this was tracked) and daily page opens.
alter table cards add column if not exists via_screenshot boolean;
create table if not exists daily_visits (
  day   date not null,
  page  text not null,
  n     integer not null default 0,
  primary key (day, page)
);
