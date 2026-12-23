-- Everything that was created by hand in Supabase before migrations
-- Made with pg_dump, schema only

CREATE TYPE public.direction AS ENUM (
    'long',
    'short'
);

CREATE TYPE public.trade_result AS ENUM (
    'win',
    'loss',
    'breakeven'
);

CREATE TYPE public.trade_type AS ENUM (
    'impulsive',
    'doubtful',
    'clear'
);

CREATE TABLE public.journals (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    user_id uuid NOT NULL,
    name text NOT NULL,
    description text,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    is_favorite boolean DEFAULT false NOT NULL
);

CREATE TABLE public.newsletter_images (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    newsletter_id uuid NOT NULL,
    cloudinary_url text NOT NULL,
    public_id text NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL
);

CREATE TABLE public.newsletters (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    user_id uuid NOT NULL,
    title text NOT NULL,
    description text,
    content text DEFAULT 'NULL'::text,
    is_favorite boolean DEFAULT false NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    cover_image_url text,
    cover_image_public_id text,
    is_public boolean DEFAULT false NOT NULL
);

CREATE TABLE public.profiles (
    id uuid NOT NULL,
    username text,
    full_name text,
    avatar_url text,
    created_at timestamp with time zone DEFAULT now(),
    avatar_public_id text,
    display_name text,
    CONSTRAINT profiles_display_name_check CHECK ((char_length(display_name) <= 50)),
    CONSTRAINT username_lowercase CHECK ((username = lower(username)))
);

CREATE TABLE public.trade_images (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    trade_id uuid,
    cloudinary_url text NOT NULL,
    public_id text NOT NULL,
    created_at timestamp with time zone DEFAULT now()
);

CREATE TABLE public.trade_notes (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    trade_id uuid NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    content text NOT NULL,
    attachments jsonb DEFAULT '[]'::jsonb NOT NULL
);

CREATE TABLE public.trades (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    user_id uuid NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    date date NOT NULL,
    symbol text NOT NULL,
    direction public.direction NOT NULL,
    entry_price numeric,
    exit_price numeric,
    quantity numeric,
    currency text DEFAULT 'USD'::text NOT NULL,
    profit numeric NOT NULL,
    result public.trade_result NOT NULL,
    trade_type public.trade_type NOT NULL,
    notes text,
    journal_id uuid,
    title text
);

ALTER TABLE ONLY public.journals
    ADD CONSTRAINT journals_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public.newsletter_images
    ADD CONSTRAINT newsletter_images_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public.newsletters
    ADD CONSTRAINT newsletters_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public.profiles
    ADD CONSTRAINT profiles_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public.profiles
    ADD CONSTRAINT profiles_username_key UNIQUE (username);

ALTER TABLE ONLY public.trade_images
    ADD CONSTRAINT trade_images_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public.trade_notes
    ADD CONSTRAINT trade_notes_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public.trades
    ADD CONSTRAINT trades_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public.journals
    ADD CONSTRAINT journals_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth.users(id);

ALTER TABLE ONLY public.newsletter_images
    ADD CONSTRAINT newsletter_images_newsletter_id_fkey FOREIGN KEY (newsletter_id) REFERENCES public.newsletters(id) ON DELETE CASCADE;

ALTER TABLE ONLY public.newsletters
    ADD CONSTRAINT newsletters_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;

ALTER TABLE ONLY public.profiles
    ADD CONSTRAINT profiles_id_fkey FOREIGN KEY (id) REFERENCES auth.users(id) ON DELETE CASCADE;

ALTER TABLE ONLY public.trade_images
    ADD CONSTRAINT trade_images_trade_id_fkey FOREIGN KEY (trade_id) REFERENCES public.trades(id) ON DELETE CASCADE;

ALTER TABLE ONLY public.trade_notes
    ADD CONSTRAINT trade_notes_trade_id_fkey FOREIGN KEY (trade_id) REFERENCES public.trades(id) ON DELETE CASCADE;

ALTER TABLE ONLY public.trades
    ADD CONSTRAINT trades_journal_id_fkey FOREIGN KEY (journal_id) REFERENCES public.journals(id) ON DELETE CASCADE;

ALTER TABLE ONLY public.trades
    ADD CONSTRAINT trades_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;

CREATE POLICY "Users can insert their own profile" ON public.profiles FOR INSERT WITH CHECK ((auth.uid() = id));

CREATE POLICY "Users can manage their own profile" ON public.profiles USING ((auth.uid() = id)) WITH CHECK ((auth.uid() = id));

CREATE POLICY "Users can manage their own trade images" ON public.trade_images USING ((EXISTS ( SELECT 1
   FROM public.trades
  WHERE ((trades.id = trade_images.trade_id) AND (trades.user_id = auth.uid())))));

CREATE POLICY "Users can read their own profile" ON public.profiles FOR SELECT USING ((auth.uid() = id));

CREATE POLICY "Users can update their own profile" ON public.profiles FOR UPDATE USING ((auth.uid() = id));

ALTER TABLE public.journals ENABLE ROW LEVEL SECURITY;

ALTER TABLE public.newsletter_images ENABLE ROW LEVEL SECURITY;

ALTER TABLE public.newsletters ENABLE ROW LEVEL SECURITY;

CREATE POLICY "own journals" ON public.journals USING ((auth.uid() = user_id));

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "public newsletters are readable by anyone" ON public.newsletters FOR SELECT TO anon USING ((is_public = true));

ALTER TABLE public.trade_images ENABLE ROW LEVEL SECURITY;

ALTER TABLE public.trade_notes ENABLE ROW LEVEL SECURITY;

CREATE POLICY "trade_notes: owner only" ON public.trade_notes USING ((EXISTS ( SELECT 1
   FROM public.trades
  WHERE ((trades.id = trade_notes.trade_id) AND (trades.user_id = auth.uid())))));

ALTER TABLE public.trades ENABLE ROW LEVEL SECURITY;

CREATE POLICY "trades: owner only" ON public.trades USING (((( SELECT auth.uid() AS uid) = user_id) AND (EXISTS ( SELECT 1
   FROM public.journals
  WHERE ((journals.id = trades.journal_id) AND (journals.user_id = ( SELECT auth.uid() AS uid))))))) WITH CHECK (((( SELECT auth.uid() AS uid) = user_id) AND (EXISTS ( SELECT 1
   FROM public.journals
  WHERE ((journals.id = trades.journal_id) AND (journals.user_id = ( SELECT auth.uid() AS uid)))))));

CREATE POLICY "users manage own newsletter images" ON public.newsletter_images USING ((auth.uid() = ( SELECT newsletters.user_id
   FROM public.newsletters
  WHERE (newsletters.id = newsletter_images.newsletter_id)))) WITH CHECK ((auth.uid() = ( SELECT newsletters.user_id
   FROM public.newsletters
  WHERE (newsletters.id = newsletter_images.newsletter_id))));

CREATE POLICY "users manage own newsletters" ON public.newsletters USING ((auth.uid() = user_id)) WITH CHECK ((auth.uid() = user_id));

GRANT ALL ON TABLE public.journals TO anon;
GRANT ALL ON TABLE public.journals TO authenticated;
GRANT ALL ON TABLE public.journals TO service_role;

GRANT ALL ON TABLE public.newsletter_images TO anon;
GRANT ALL ON TABLE public.newsletter_images TO authenticated;
GRANT ALL ON TABLE public.newsletter_images TO service_role;

-- Visitors without a session can only read some columns of newsletters
REVOKE SELECT ON TABLE public.newsletters FROM anon;

GRANT INSERT,REFERENCES,DELETE,TRIGGER,TRUNCATE,MAINTAIN,UPDATE ON TABLE public.newsletters TO anon;
GRANT ALL ON TABLE public.newsletters TO authenticated;
GRANT ALL ON TABLE public.newsletters TO service_role;

GRANT SELECT(id) ON TABLE public.newsletters TO anon;

GRANT SELECT(title) ON TABLE public.newsletters TO anon;

GRANT SELECT(description) ON TABLE public.newsletters TO anon;

GRANT SELECT(content) ON TABLE public.newsletters TO anon;

GRANT SELECT(created_at) ON TABLE public.newsletters TO anon;

GRANT SELECT(cover_image_url) ON TABLE public.newsletters TO anon;

GRANT SELECT(is_public) ON TABLE public.newsletters TO anon;

GRANT ALL ON TABLE public.profiles TO anon;
GRANT ALL ON TABLE public.profiles TO authenticated;
GRANT ALL ON TABLE public.profiles TO service_role;

GRANT ALL ON TABLE public.trade_images TO anon;
GRANT ALL ON TABLE public.trade_images TO authenticated;
GRANT ALL ON TABLE public.trade_images TO service_role;

GRANT ALL ON TABLE public.trade_notes TO anon;
GRANT ALL ON TABLE public.trade_notes TO authenticated;
GRANT ALL ON TABLE public.trade_notes TO service_role;

GRANT ALL ON TABLE public.trades TO anon;
GRANT ALL ON TABLE public.trades TO authenticated;
GRANT ALL ON TABLE public.trades TO service_role;
