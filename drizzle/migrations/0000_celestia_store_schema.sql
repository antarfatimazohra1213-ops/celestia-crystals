
CREATE TYPE public.app_role AS ENUM ('admin');

CREATE TABLE public.user_roles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  role public.app_role NOT NULL,
  UNIQUE (user_id, role)
);
GRANT SELECT ON public.user_roles TO authenticated;
GRANT ALL ON public.user_roles TO service_role;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users read own roles" ON public.user_roles FOR SELECT TO authenticated USING (user_id = auth.uid());

CREATE OR REPLACE FUNCTION public.has_role(_user_id uuid, _role public.app_role)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = _user_id AND role = _role)
$$;

CREATE TABLE public.store_admin_emails (
  email text PRIMARY KEY CHECK (email = lower(trim(email)))
);
GRANT ALL ON public.store_admin_emails TO service_role;
ALTER TABLE public.store_admin_emails ENABLE ROW LEVEL SECURITY;
INSERT INTO public.store_admin_emails(email) VALUES
  ('antar.fatima.zohra1213@gmail.com'), ('celestia.crystals00@gmail.com');

CREATE OR REPLACE FUNCTION public.grant_store_admin_on_verified_email()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF NEW.email_confirmed_at IS NOT NULL AND NEW.email IS NOT NULL
     AND EXISTS (SELECT 1 FROM public.store_admin_emails WHERE email = lower(trim(NEW.email))) THEN
    INSERT INTO public.user_roles(user_id, role) VALUES (NEW.id, 'admin') ON CONFLICT DO NOTHING;
  END IF;
  RETURN NEW;
END;
$$;
CREATE TRIGGER on_auth_user_store_admin
AFTER INSERT OR UPDATE OF email_confirmed_at, email ON auth.users
FOR EACH ROW EXECUTE FUNCTION public.grant_store_admin_on_verified_email();

CREATE TYPE public.customer_order_status AS ENUM ('pending','accepted','rejected','processing','completed');
CREATE TYPE public.customer_order_payment_method AS ENUM ('baridimob','ccp','binance');
CREATE TYPE public.customer_order_completion_email_status AS ENUM ('not_started','not_configured','sending','sent','failed','skipped');
CREATE TYPE public.customer_review_status AS ENUM ('pending','approved','rejected');

CREATE TABLE public.customer_orders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  reference varchar(24) NOT NULL UNIQUE,
  customer_name varchar(80) NOT NULL,
  customer_phone varchar(24) NOT NULL,
  customer_email varchar(254),
  customer_language varchar(2) NOT NULL DEFAULT 'en' CHECK (customer_language IN ('en','ar')),
  items jsonb NOT NULL,
  known_subtotal_dzd integer NOT NULL DEFAULT 0 CHECK (known_subtotal_dzd >= 0),
  requested_total_dzd integer CHECK (requested_total_dzd IS NULL OR requested_total_dzd >= 0),
  unpriced_count integer NOT NULL DEFAULT 0 CHECK (unpriced_count >= 0),
  note text,
  rejection_reason text,
  status public.customer_order_status NOT NULL DEFAULT 'pending',
  payment_method public.customer_order_payment_method,
  payment_time varchar(5) CHECK (payment_time IS NULL OR payment_time ~ '^(?:[01][0-9]|2[0-3]):[0-5][0-9]$'),
  acceptance_email_status public.customer_order_completion_email_status NOT NULL DEFAULT 'not_started',
  acceptance_email_attempts integer NOT NULL DEFAULT 0 CHECK (acceptance_email_attempts >= 0),
  acceptance_email_attempted_at timestamptz,
  acceptance_email_sent_at timestamptz,
  acceptance_email_last_error varchar(500),
  completion_email_status public.customer_order_completion_email_status NOT NULL DEFAULT 'not_started',
  completion_email_attempts integer NOT NULL DEFAULT 0 CHECK (completion_email_attempts >= 0),
  completion_email_attempted_at timestamptz,
  completion_email_sent_at timestamptz,
  completion_email_last_error varchar(500),
  tracking_token_hash varchar(64) NOT NULL UNIQUE,
  client_hash varchar(64) NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  status_updated_by varchar(255)
);
CREATE INDEX customer_orders_status_created_idx ON public.customer_orders(status, created_at);
CREATE INDEX customer_orders_client_created_idx ON public.customer_orders(client_hash, created_at);
GRANT ALL ON public.customer_orders TO service_role;
ALTER TABLE public.customer_orders ENABLE ROW LEVEL SECURITY;

CREATE TABLE public.customer_order_status_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id uuid NOT NULL REFERENCES public.customer_orders(id) ON DELETE CASCADE,
  status public.customer_order_status NOT NULL,
  changed_at timestamptz NOT NULL DEFAULT now(),
  changed_by varchar(255)
);
CREATE INDEX customer_order_status_events_order_changed_idx ON public.customer_order_status_events(order_id, changed_at);
GRANT ALL ON public.customer_order_status_events TO service_role;
ALTER TABLE public.customer_order_status_events ENABLE ROW LEVEL SECURITY;

CREATE TABLE public.customer_order_proofs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id uuid NOT NULL UNIQUE REFERENCES public.customer_orders(id) ON DELETE CASCADE,
  object_path varchar(512) NOT NULL UNIQUE,
  file_name varchar(255) NOT NULL,
  content_type varchar(100) NOT NULL,
  size_bytes integer NOT NULL CHECK (size_bytes > 0 AND size_bytes <= 10485760),
  uploaded_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX customer_order_proofs_uploaded_idx ON public.customer_order_proofs(uploaded_at);
GRANT ALL ON public.customer_order_proofs TO service_role;
ALTER TABLE public.customer_order_proofs ENABLE ROW LEVEL SECURITY;

CREATE TABLE public.customer_order_notifications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id uuid NOT NULL REFERENCES public.customer_orders(id) ON DELETE CASCADE,
  kind varchar(24) NOT NULL DEFAULT 'new_order' CHECK (kind = 'new_order'),
  read_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (order_id, kind)
);
CREATE INDEX customer_order_notifications_created_idx ON public.customer_order_notifications(created_at);
CREATE INDEX customer_order_notifications_unread_idx ON public.customer_order_notifications(read_at);
GRANT ALL ON public.customer_order_notifications TO service_role;
ALTER TABLE public.customer_order_notifications ENABLE ROW LEVEL SECURITY;

CREATE TABLE public.customer_order_payment_settings (
  method public.customer_order_payment_method PRIMARY KEY,
  account_details text NOT NULL DEFAULT '',
  instructions text NOT NULL DEFAULT '',
  updated_by varchar(255),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT ALL ON public.customer_order_payment_settings TO service_role;
ALTER TABLE public.customer_order_payment_settings ENABLE ROW LEVEL SECURITY;
INSERT INTO public.customer_order_payment_settings(method, account_details, instructions) VALUES
  ('baridimob', '00799999004286915497', ''),
  ('ccp', '', ''),
  ('binance', '1179610083', 'Use the provided Binance ID. Confirm the asset and network before sending.');

CREATE TABLE public.customer_reviews (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  rating integer NOT NULL CHECK (rating BETWEEN 1 AND 5),
  comment text NOT NULL,
  name varchar(80),
  order_reference varchar(80),
  status public.customer_review_status NOT NULL DEFAULT 'pending',
  created_at timestamptz NOT NULL DEFAULT now(),
  moderated_at timestamptz,
  client_hash varchar(64) NOT NULL,
  duplicate_hash varchar(64) NOT NULL UNIQUE
);
CREATE INDEX customer_reviews_status_created_idx ON public.customer_reviews(status, created_at);
CREATE INDEX customer_reviews_client_created_idx ON public.customer_reviews(client_hash, created_at);
GRANT ALL ON public.customer_reviews TO service_role;
ALTER TABLE public.customer_reviews ENABLE ROW LEVEL SECURITY;

CREATE TABLE public.admin_push_vapid_settings (
  singleton_id integer PRIMARY KEY DEFAULT 1 CHECK (singleton_id = 1),
  public_key varchar(128) NOT NULL,
  encrypted_private_key text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT ALL ON public.admin_push_vapid_settings TO service_role;
ALTER TABLE public.admin_push_vapid_settings ENABLE ROW LEVEL SECURITY;

CREATE TABLE public.admin_push_subscriptions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  admin_user_id varchar(255) NOT NULL,
  endpoint_hash varchar(64) NOT NULL UNIQUE,
  encrypted_subscription text NOT NULL,
  user_agent varchar(512),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  last_sent_at timestamptz
);
CREATE INDEX admin_push_subscriptions_admin_user_idx ON public.admin_push_subscriptions(admin_user_id);
GRANT ALL ON public.admin_push_subscriptions TO service_role;
ALTER TABLE public.admin_push_subscriptions ENABLE ROW LEVEL SECURITY;

CREATE OR REPLACE FUNCTION public.create_customer_order(_order jsonb, _max_per_hour integer)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  _client text := _order->>'client_hash';
  _count integer;
  _row public.customer_orders;
BEGIN
  PERFORM pg_advisory_xact_lock(hashtext(_client)::bigint);
  SELECT count(*) INTO _count FROM public.customer_orders
    WHERE client_hash = _client AND created_at >= now() - interval '1 hour';
  IF _count >= _max_per_hour THEN
    RETURN jsonb_build_object('limited', true);
  END IF;
  INSERT INTO public.customer_orders(reference, customer_name, customer_phone, customer_email, customer_language,
    items, known_subtotal_dzd, requested_total_dzd, unpriced_count, payment_method, payment_time, note,
    tracking_token_hash, client_hash)
  VALUES (_order->>'reference', _order->>'customer_name', _order->>'customer_phone', NULLIF(_order->>'customer_email',''),
    COALESCE(_order->>'customer_language','en'), _order->'items', (_order->>'known_subtotal_dzd')::integer,
    (_order->>'requested_total_dzd')::integer, (_order->>'unpriced_count')::integer,
    (_order->>'payment_method')::public.customer_order_payment_method, _order->>'payment_time', NULLIF(_order->>'note',''),
    _order->>'tracking_token_hash', _client)
  RETURNING * INTO _row;
  INSERT INTO public.customer_order_status_events(order_id, status, changed_at) VALUES (_row.id, 'pending', _row.created_at);
  INSERT INTO public.customer_order_notifications(order_id, kind, created_at) VALUES (_row.id, 'new_order', _row.created_at);
  RETURN jsonb_build_object('limited', false, 'id', _row.id, 'reference', _row.reference, 'status', _row.status);
END;
$$;

CREATE OR REPLACE FUNCTION public.admin_update_order_status(_order_id uuid, _status public.customer_order_status,
  _set_reason boolean, _reason text, _actor text)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  _cur public.customer_orders;
  _reason_final text;
BEGIN
  SELECT * INTO _cur FROM public.customer_orders WHERE id = _order_id FOR UPDATE;
  IF NOT FOUND THEN RETURN jsonb_build_object('kind','not_found'); END IF;
  IF NOT EXISTS (SELECT 1 FROM public.customer_order_status_events WHERE order_id = _cur.id) THEN
    INSERT INTO public.customer_order_status_events(order_id, status, changed_at, changed_by)
    VALUES (_cur.id, _cur.status, _cur.updated_at, _cur.status_updated_by);
  END IF;
  _reason_final := CASE WHEN _set_reason THEN NULLIF(trim(COALESCE(_reason,'')), '') ELSE _cur.rejection_reason END;
  IF _cur.status <> _status OR _reason_final IS DISTINCT FROM _cur.rejection_reason THEN
    UPDATE public.customer_orders SET status = _status, rejection_reason = _reason_final, updated_at = now(), status_updated_by = _actor
      WHERE id = _cur.id;
    IF _cur.status <> _status THEN
      INSERT INTO public.customer_order_status_events(order_id, status, changed_at, changed_by) VALUES (_cur.id, _status, now(), _actor);
    END IF;
  END IF;
  RETURN jsonb_build_object('kind','updated',
    'to_accepted', _cur.status <> 'accepted' AND _status = 'accepted',
    'to_completed', _cur.status <> 'completed' AND _status = 'completed');
END;
$$;

CREATE OR REPLACE FUNCTION public.submit_customer_review(_review jsonb, _max_per_hour integer)
RETURNS text LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  _client text := _review->>'client_hash';
  _count integer;
BEGIN
  PERFORM pg_advisory_xact_lock(hashtext(_client)::bigint);
  SELECT count(*) INTO _count FROM public.customer_reviews WHERE client_hash = _client AND created_at >= now() - interval '1 hour';
  IF _count >= _max_per_hour THEN RETURN 'rate_limited'; END IF;
  INSERT INTO public.customer_reviews(rating, comment, name, order_reference, client_hash, duplicate_hash, status)
  VALUES ((_review->>'rating')::integer, _review->>'comment', NULLIF(_review->>'name',''), NULLIF(_review->>'order_reference',''),
    _client, _review->>'duplicate_hash', 'pending');
  RETURN 'created';
EXCEPTION WHEN unique_violation THEN
  RETURN 'duplicate';
END;
$$;

REVOKE ALL ON FUNCTION public.create_customer_order(jsonb, integer) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.admin_update_order_status(uuid, public.customer_order_status, boolean, text, text) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.submit_customer_review(jsonb, integer) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.grant_store_admin_on_verified_email() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.create_customer_order(jsonb, integer) TO service_role;
GRANT EXECUTE ON FUNCTION public.admin_update_order_status(uuid, public.customer_order_status, boolean, text, text) TO service_role;
GRANT EXECUTE ON FUNCTION public.submit_customer_review(jsonb, integer) TO service_role;
