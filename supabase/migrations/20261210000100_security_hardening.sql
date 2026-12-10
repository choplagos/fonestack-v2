-- Restrict direct invoice access. Public invoices remain available only through
-- get_public_invoice, if/when it is executed with an explicit invoice identifier.
DROP POLICY IF EXISTS "anon_read_invoice_by_id" ON public.invoices;
REVOKE ALL ON TABLE public.invoices FROM anon;

-- Allow public trade-in submissions, but never anonymous reads or mutations.
DROP POLICY IF EXISTS "Anyone can submit a trade-in request" ON public.trade_in_requests;
CREATE POLICY "Anyone can submit a trade-in request"
  ON public.trade_in_requests AS PERMISSIVE FOR INSERT
  TO anon, authenticated
  WITH CHECK (true);

DROP POLICY IF EXISTS "Authenticated users can view trade-in requests" ON public.trade_in_requests;
CREATE POLICY "Authenticated users can view trade-in requests"
  ON public.trade_in_requests AS PERMISSIVE FOR SELECT
  TO authenticated
  USING (public.is_admin());

DROP POLICY IF EXISTS "Authenticated users can update trade-in requests" ON public.trade_in_requests;
CREATE POLICY "Authenticated users can update trade-in requests"
  ON public.trade_in_requests AS PERMISSIVE FOR UPDATE
  TO authenticated
  USING (public.is_admin() AND public.admin_role() <> 'technician')
  WITH CHECK (public.is_admin() AND public.admin_role() <> 'technician');

REVOKE ALL ON TABLE public.trade_in_requests FROM anon;
GRANT INSERT ON TABLE public.trade_in_requests TO anon;

-- Prevent direct successful-login RPC calls by anonymous callers or mismatched identities.
CREATE OR REPLACE FUNCTION public.record_login_attempt(
  p_email text,
  p_ip text,
  p_user_agent text,
  p_device_hash text,
  p_success boolean
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_event_count integer;
  v_is_new_device boolean := false;
  v_caller_email text;
BEGIN
  IF p_success THEN
    v_caller_email := auth.jwt() ->> 'email';

    IF auth.uid() IS NULL
      OR v_caller_email IS NULL
      OR lower(v_caller_email) <> lower(p_email)
      OR NOT EXISTS (
        SELECT 1
        FROM public.admin_users AS au
        WHERE lower(au.email) = lower(p_email)
      )
    THEN
      RAISE insufficient_privilege
        USING MESSAGE = 'A signed-in admin session is required for successful login attempts';
    END IF;
  END IF;

  SELECT count(*)::integer
  INTO v_event_count
  FROM public.login_events
  WHERE ip = p_ip
    AND created_at >= now() - interval '1 hour';

  IF v_event_count >= 200 THEN
    RETURN jsonb_build_object('is_new_device', false);
  END IF;

  IF p_success THEN
    SELECT NOT EXISTS (
      SELECT 1
      FROM public.login_events AS prior
      WHERE lower(prior.email) = lower(p_email)
        AND prior.device_hash IS NOT DISTINCT FROM p_device_hash
        AND prior.success = true
    )
    INTO v_is_new_device;
  END IF;

  INSERT INTO public.login_events (email, ip, user_agent, device_hash, success, is_new_device)
  VALUES (p_email, p_ip, p_user_agent, p_device_hash, p_success, v_is_new_device);

  RETURN jsonb_build_object('is_new_device', v_is_new_device);
END;
$$;

REVOKE ALL ON FUNCTION public.record_login_attempt(text, text, text, text, boolean) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.record_login_attempt(text, text, text, text, boolean) TO anon, authenticated;
