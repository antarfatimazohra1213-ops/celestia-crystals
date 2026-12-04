CREATE TABLE public.customer_status_notifications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id uuid NOT NULL REFERENCES public.customer_orders(id) ON DELETE CASCADE,
  status_event_id uuid NOT NULL UNIQUE REFERENCES public.customer_order_status_events(id) ON DELETE CASCADE,
  status public.customer_order_status NOT NULL,
  read_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX customer_status_notifications_order_idx ON public.customer_status_notifications(order_id, created_at);
GRANT ALL ON public.customer_status_notifications TO service_role;
ALTER TABLE public.customer_status_notifications ENABLE ROW LEVEL SECURITY;

CREATE TABLE public.admin_site_notifications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  kind varchar(32) NOT NULL,
  title_en varchar(200) NOT NULL,
  title_ar varchar(200) NOT NULL,
  link text NOT NULL DEFAULT '/admin',
  dedupe_key varchar(120) NOT NULL UNIQUE,
  read_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX admin_site_notifications_created_idx ON public.admin_site_notifications(created_at);
GRANT ALL ON public.admin_site_notifications TO service_role;
ALTER TABLE public.admin_site_notifications ENABLE ROW LEVEL SECURITY;

CREATE OR REPLACE FUNCTION public.notify_customer_status_event() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF NEW.status IN ('accepted', 'rejected') THEN
    INSERT INTO public.customer_status_notifications(order_id, status_event_id, status, created_at)
    VALUES (NEW.order_id, NEW.id, NEW.status, NEW.changed_at)
    ON CONFLICT (status_event_id) DO NOTHING;
  END IF;
  RETURN NEW;
END;
$$;
REVOKE EXECUTE ON FUNCTION public.notify_customer_status_event() FROM public, anon, authenticated;
CREATE TRIGGER customer_status_event_notify AFTER INSERT ON public.customer_order_status_events
  FOR EACH ROW EXECUTE FUNCTION public.notify_customer_status_event();

CREATE OR REPLACE FUNCTION public.notify_admin_new_review() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  INSERT INTO public.admin_site_notifications(kind, title_en, title_ar, link, dedupe_key, created_at)
  VALUES ('review_pending', 'New review awaiting approval (' || NEW.rating || '★)', 'تقييم جديد بانتظار الموافقة (' || NEW.rating || '★)',
    '/admin/reviews', 'review:' || NEW.id, NEW.created_at)
  ON CONFLICT (dedupe_key) DO NOTHING;
  RETURN NEW;
END;
$$;
REVOKE EXECUTE ON FUNCTION public.notify_admin_new_review() FROM public, anon, authenticated;
CREATE TRIGGER customer_review_notify_admin AFTER INSERT ON public.customer_reviews
  FOR EACH ROW EXECUTE FUNCTION public.notify_admin_new_review();