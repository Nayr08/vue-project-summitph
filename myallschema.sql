create table public.accounts (
  id bigint generated always as identity not null,
  email text not null,
  password text not null,
  created_at timestamp with time zone null default now(),
  platform text null,
  role text not null default 'client'::text,
  constraint accounts_pkey primary key (id),
  constraint accounts_email_key unique (email),
  constraint accounts_role_check check (
    (role = any (array['admin'::text, 'client'::text]))
  )
) TABLESPACE pg_default;


create table public.achievement_definitions (
  id bigserial not null,
  name character varying(255) not null,
  description text null,
  icon character varying(50) null,
  category character varying(50) null,
  requirement_type character varying(50) null,
  requirement_value integer null,
  badge_color character varying(50) null,
  is_active boolean null default true,
  created_at timestamp without time zone null default now(),
  constraint achievement_definitions_pkey primary key (id),
  constraint achievement_definitions_name_key unique (name)
) TABLESPACE pg_default;

create index IF not exists idx_achievement_definitions_category on public.achievement_definitions using btree (category) TABLESPACE pg_default;

create table public.achievement_progress (
  id bigserial not null,
  email text not null,
  achievement_id bigint not null,
  current_progress integer null default 0,
  target_value integer not null,
  is_unlocked boolean null default false,
  last_updated timestamp without time zone null default now(),
  constraint achievement_progress_pkey primary key (id),
  constraint achievement_progress_email_achievement_id_key unique (email, achievement_id),
  constraint achievement_progress_achievement_id_fkey foreign KEY (achievement_id) references achievement_definitions (id) on delete CASCADE,
  constraint achievement_progress_email_fkey foreign KEY (email) references accounts (email) on delete CASCADE
) TABLESPACE pg_default;

create index IF not exists idx_achievement_progress_email on public.achievement_progress using btree (email) TABLESPACE pg_default;

create table public.addon_list (
  id bigserial not null,
  name character varying(255) not null,
  description text null,
  price numeric(10, 2) not null,
  category character varying(50) null,
  is_available boolean null default true,
  created_at timestamp without time zone null default now(),
  constraint addon_list_pkey primary key (id)
) TABLESPACE pg_default;

create table public.booking_addons (
  id bigserial not null,
  booking_id bigint not null,
  addon_name character varying(255) not null,
  addon_price numeric(10, 2) not null,
  quantity integer null default 1,
  created_at timestamp without time zone null default now(),
  constraint booking_addons_pkey primary key (id),
  constraint booking_addons_booking_id_fkey foreign KEY (booking_id) references bookings (id) on delete CASCADE
) TABLESPACE pg_default;


create table public.bookings (
  id bigserial not null,
  email text not null,
  mountain_id bigint not null,
  booking_date date not null,
  number_of_hikers integer not null,
  total_price numeric(10, 2) not null,
  payment_status character varying(50) null default 'pending'::character varying,
  booking_status character varying(50) null default 'confirmed'::character varying,
  special_requests text null,
  created_at timestamp without time zone null default now(),
  updated_at timestamp without time zone null default now(),
  trail_name character varying(255) null,
  constraint bookings_pkey primary key (id),
  constraint bookings_email_fkey foreign KEY (email) references accounts (email),
  constraint bookings_mountain_id_fkey foreign KEY (mountain_id) references mountains (id)
) TABLESPACE pg_default;

create table public.hikers (
  id bigserial not null,
  booking_id bigint not null,
  hiker_name character varying(255) not null,
  hiker_age integer not null,
  hiker_contact character varying(20) null,
  created_at timestamp without time zone null default now(),
  constraint hikers_pkey primary key (id),
  constraint hikers_booking_id_fkey foreign KEY (booking_id) references bookings (id) on delete CASCADE
) TABLESPACE pg_default;

create table public.mountains (
  id bigserial not null,
  name character varying(255) not null,
  location character varying(255) not null,
  difficulty character varying(50) not null,
  duration character varying(100) not null,
  elevation character varying(50) not null,
  price numeric(10, 2) not null,
  rating numeric(3, 2) null,
  reviews integer null default 0,
  image text null,
  description text null,
  highlights text[] not null default '{}'::text[],
  created_at timestamp with time zone null default now(),
  updated_at timestamp with time zone null default now(),
  coordinates jsonb null,
  trails text null,
  available character varying(3) not null default 'yes'::character varying,
  constraint mountains_pkey primary key (id),
  constraint mountains_available_check check (
    (
      (available)::text = any (
        (
          array['yes'::character varying, 'no'::character varying]
        )::text[]
      )
    )
  ),
  constraint mountains_rating_check check (
    (
      (rating >= (0)::numeric)
      and (rating <= (5)::numeric)
    )
  )
) TABLESPACE pg_default;

create table public.user_achievements (
  id bigserial not null,
  email text not null,
  achievement_id bigint not null,
  unlocked_at timestamp without time zone not null default now(),
  progress_percentage integer null default 0,
  created_at timestamp without time zone null default now(),
  constraint user_achievements_pkey primary key (id),
  constraint user_achievements_email_achievement_id_key unique (email, achievement_id),
  constraint user_achievements_achievement_id_fkey foreign KEY (achievement_id) references achievement_definitions (id) on delete CASCADE,
  constraint user_achievements_email_fkey foreign KEY (email) references accounts (email) on delete CASCADE
) TABLESPACE pg_default;

create index IF not exists idx_user_achievements_email on public.user_achievements using btree (email) TABLESPACE pg_default;

-- ============================================
-- MY CONNECTS: PHASE 1 - THREADS & FRIENDS
-- ============================================

create table public.friendships (
  id bigserial not null,
  sender_email text not null,
  receiver_email text not null,
  status character varying(50) not null default 'pending'::character varying,
  created_at timestamp without time zone null default now(),
  updated_at timestamp without time zone null default now(),
  constraint friendships_pkey primary key (id),
  constraint friendships_sender_email_fkey foreign key (sender_email) references accounts (email) on delete CASCADE,
  constraint friendships_receiver_email_fkey foreign key (receiver_email) references accounts (email) on delete CASCADE,
  constraint friendships_status_check check (
    (status = any (array['pending'::character varying, 'accepted'::character varying, 'blocked'::character varying]))
  ),
  constraint friendships_no_self_friend check (sender_email != receiver_email),
  constraint friendships_unique_pair unique (
    least(sender_email, receiver_email),
    greatest(sender_email, receiver_email)
  )
) TABLESPACE pg_default;

create index IF not exists idx_friendships_sender_email on public.friendships using btree (sender_email) TABLESPACE pg_default;
create index IF not exists idx_friendships_receiver_email on public.friendships using btree (receiver_email) TABLESPACE pg_default;
create index IF not exists idx_friendships_status on public.friendships using btree (status) TABLESPACE pg_default;

create table public.threads (
  id bigserial not null,
  creator_email text not null,
  title character varying(255) not null,
  description text not null,
  mountain_id bigint null,
  category character varying(100) not null default 'general'::character varying,
  reply_count integer null default 0,
  is_pinned boolean null default false,
  is_closed boolean null default false,
  created_at timestamp without time zone null default now(),
  updated_at timestamp without time zone null default now(),
  constraint threads_pkey primary key (id),
  constraint threads_creator_email_fkey foreign key (creator_email) references accounts (email) on delete CASCADE,
  constraint threads_mountain_id_fkey foreign key (mountain_id) references mountains (id) on delete SET NULL,
  constraint threads_category_check check (
    (category = any (array['general'::character varying, 'tips'::character varying, 'events'::character varying, 'support'::character varying]))
  )
) TABLESPACE pg_default;

create index IF not exists idx_threads_creator_email on public.threads using btree (creator_email) TABLESPACE pg_default;
create index IF not exists idx_threads_mountain_id on public.threads using btree (mountain_id) TABLESPACE pg_default;
create index IF not exists idx_threads_category on public.threads using btree (category) TABLESPACE pg_default;
create index IF not exists idx_threads_created_at on public.threads using btree (created_at DESC) TABLESPACE pg_default;

create table public.thread_replies (
  id bigserial not null,
  thread_id bigint not null,
  author_email text not null,
  content text not null,
  is_helpful boolean null default false,
  helpful_count integer null default 0,
  created_at timestamp without time zone null default now(),
  updated_at timestamp without time zone null default now(),
  constraint thread_replies_pkey primary key (id),
  constraint thread_replies_thread_id_fkey foreign key (thread_id) references threads (id) on delete CASCADE,
  constraint thread_replies_author_email_fkey foreign key (author_email) references accounts (email) on delete CASCADE
) TABLESPACE pg_default;

create index IF not exists idx_thread_replies_thread_id on public.thread_replies using btree (thread_id) TABLESPACE pg_default;
create index IF not exists idx_thread_replies_author_email on public.thread_replies using btree (author_email) TABLESPACE pg_default;
create index IF not exists idx_thread_replies_created_at on public.thread_replies using btree (created_at DESC) TABLESPACE pg_default;

-- ============================================
-- MY CONNECTS: PHASE 2 - MESSAGING & PROFILES
-- ============================================

create table public.direct_messages (
  id bigserial not null,
  sender_email text not null,
  receiver_email text not null,
  content text not null,
  is_read boolean null default false,
  read_at timestamp without time zone null,
  created_at timestamp without time zone null default now(),
  constraint direct_messages_pkey primary key (id),
  constraint direct_messages_sender_email_fkey foreign key (sender_email) references accounts (email) on delete CASCADE,
  constraint direct_messages_receiver_email_fkey foreign key (receiver_email) references accounts (email) on delete CASCADE,
  constraint direct_messages_no_self_message check (sender_email != receiver_email)
) TABLESPACE pg_default;

create index IF not exists idx_direct_messages_sender_email on public.direct_messages using btree (sender_email) TABLESPACE pg_default;
create index IF not exists idx_direct_messages_receiver_email on public.direct_messages using btree (receiver_email) TABLESPACE pg_default;
create index IF not exists idx_direct_messages_conversation on public.direct_messages using btree (
  least(sender_email, receiver_email),
  greatest(sender_email, receiver_email)
) TABLESPACE pg_default;
create index IF not exists idx_direct_messages_is_read on public.direct_messages using btree (is_read) TABLESPACE pg_default;
create index IF not exists idx_direct_messages_created_at on public.direct_messages using btree (created_at DESC) TABLESPACE pg_default;

create table public.message_notifications (
  id bigserial not null,
  user_email text not null,
  message_id bigint not null,
  is_read boolean null default false,
  read_at timestamp without time zone null,
  created_at timestamp without time zone null default now(),
  constraint message_notifications_pkey primary key (id),
  constraint message_notifications_user_email_fkey foreign key (user_email) references accounts (email) on delete CASCADE,
  constraint message_notifications_message_id_fkey foreign key (message_id) references direct_messages (id) on delete CASCADE,
  constraint message_notifications_user_message_key unique (user_email, message_id)
) TABLESPACE pg_default;

create index IF not exists idx_message_notifications_user_email on public.message_notifications using btree (user_email) TABLESPACE pg_default;
create index IF not exists idx_message_notifications_is_read on public.message_notifications using btree (is_read) TABLESPACE pg_default;

create table public.user_profiles (
  id bigserial not null,
  email text not null,
  bio text null,
  hiking_level character varying(50) null default 'beginner'::character varying,
  total_hikes integer null default 0,
  total_mountains integer null default 0,
  favorite_mountain_id bigint null,
  profile_updated_at timestamp without time zone null default now(),
  constraint user_profiles_pkey primary key (id),
  constraint user_profiles_email_key unique (email),
  constraint user_profiles_email_fkey foreign key (email) references accounts (email) on delete CASCADE,
  constraint user_profiles_favorite_mountain_id_fkey foreign key (favorite_mountain_id) references mountains (id) on delete SET NULL,
  constraint user_profiles_hiking_level_check check (
    (hiking_level = any (array['beginner'::character varying, 'intermediate'::character varying, 'advanced'::character varying, 'expert'::character varying]))
  )
) TABLESPACE pg_default;

create index IF not exists idx_user_profiles_email on public.user_profiles using btree (email) TABLESPACE pg_default;
create index IF not exists idx_user_profiles_hiking_level on public.user_profiles using btree (hiking_level) TABLESPACE pg_default;

create table public.thread_subscriptions (
  id bigserial not null,
  user_email text not null,
  thread_id bigint not null,
  subscribed_at timestamp without time zone null default now(),
  is_muted boolean null default false,
  constraint thread_subscriptions_pkey primary key (id),
  constraint thread_subscriptions_user_email_fkey foreign key (user_email) references accounts (email) on delete CASCADE,
  constraint thread_subscriptions_thread_id_fkey foreign key (thread_id) references threads (id) on delete CASCADE,
  constraint thread_subscriptions_user_thread_key unique (user_email, thread_id)
) TABLESPACE pg_default;

create index IF not exists idx_thread_subscriptions_user_email on public.thread_subscriptions using btree (user_email) TABLESPACE pg_default;
create index IF not exists idx_thread_subscriptions_thread_id on public.thread_subscriptions using btree (thread_id) TABLESPACE pg_default;

create table public.admin_messages (
  id bigserial not null,
  user_email text not null,
  subject character varying(255) not null,
  message text not null,
  category character varying(100) not null default 'general'::character varying,
  status character varying(50) not null default 'open'::character varying,
  admin_reply text null,
  admin_reply_at timestamp without time zone null,
  created_at timestamp without time zone null default now(),
  resolved_at timestamp without time zone null,
  constraint admin_messages_pkey primary key (id),
  constraint admin_messages_user_email_fkey foreign key (user_email) references accounts (email) on delete CASCADE,
  constraint admin_messages_category_check check (
    (category = any (array['booking'::character varying, 'payment'::character varying, 'technical'::character varying, 'general'::character varying, 'feedback'::character varying]))
  ),
  constraint admin_messages_status_check check (
    (status = any (array['open'::character varying, 'in_progress'::character varying, 'resolved'::character varying, 'closed'::character varying]))
  )
) TABLESPACE pg_default;

create index IF not exists idx_admin_messages_user_email on public.admin_messages using btree (user_email) TABLESPACE pg_default;
create index IF not exists idx_admin_messages_status on public.admin_messages using btree (status) TABLESPACE pg_default;
create index IF not exists idx_admin_messages_category on public.admin_messages using btree (category) TABLESPACE pg_default;
create index IF not exists idx_admin_messages_created_at on public.admin_messages using btree (created_at DESC) TABLESPACE pg_default;