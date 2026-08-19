
-- 1. Harden functions
CREATE OR REPLACE FUNCTION public.atualiza_timestamp()
RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $function$
begin
  new.updated_at = now();
  return new;
end;
$function$;

REVOKE ALL ON FUNCTION public.atualiza_timestamp() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.handle_new_user() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.assign_default_admin() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.has_role(uuid, public.app_role) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) TO authenticated;

-- Safe display-name lookup for chat
CREATE OR REPLACE FUNCTION public.get_display_name(_user_id uuid)
RETURNS text LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT nome FROM public.perfis WHERE id = _user_id
$$;
REVOKE ALL ON FUNCTION public.get_display_name(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.get_display_name(uuid) TO authenticated;

-- 2. Revoke anon visibility for non-public tables
REVOKE SELECT ON public.perfis FROM anon;
REVOKE SELECT ON public.mensagens_chat FROM anon;
REVOKE SELECT ON public.user_roles FROM anon;
REVOKE SELECT ON public.scale_processes FROM anon;
REVOKE SELECT ON public.sugestoes FROM anon;
GRANT INSERT ON public.sugestoes TO anon;

-- 3. perfis: only own profile readable
DROP POLICY IF EXISTS "Authenticated users can view profiles" ON public.perfis;
CREATE POLICY "Users can view their own profile"
ON public.perfis FOR SELECT TO authenticated
USING (id = auth.uid() OR public.has_role(auth.uid(), 'admin'::app_role));

-- 4. configuracao_site: admin-only writes
DROP POLICY IF EXISTS "Usuários autenticados podem atualizar configurações" ON public.configuracao_site;
CREATE POLICY "Admins can update site configuration"
ON public.configuracao_site FOR UPDATE TO authenticated
USING (public.has_role(auth.uid(), 'admin'::app_role))
WITH CHECK (public.has_role(auth.uid(), 'admin'::app_role));

-- 5. impressoras: admin-only writes
DROP POLICY IF EXISTS "Usuários autenticados podem atualizar impressoras" ON public.impressoras;
DROP POLICY IF EXISTS "Usuários autenticados podem deletar impressoras" ON public.impressoras;
DROP POLICY IF EXISTS "Usuários autenticados podem inserir impressoras" ON public.impressoras;
CREATE POLICY "Admins can insert printers" ON public.impressoras FOR INSERT TO authenticated
WITH CHECK (public.has_role(auth.uid(), 'admin'::app_role));
CREATE POLICY "Admins can update printers" ON public.impressoras FOR UPDATE TO authenticated
USING (public.has_role(auth.uid(), 'admin'::app_role))
WITH CHECK (public.has_role(auth.uid(), 'admin'::app_role));
CREATE POLICY "Admins can delete printers" ON public.impressoras FOR DELETE TO authenticated
USING (public.has_role(auth.uid(), 'admin'::app_role));

-- 6. tutoriais: admin-only writes
DROP POLICY IF EXISTS "Usuários autenticados podem atualizar tutoriais" ON public.tutoriais;
DROP POLICY IF EXISTS "Usuários autenticados podem deletar tutoriais" ON public.tutoriais;
DROP POLICY IF EXISTS "Usuários autenticados podem inserir tutoriais" ON public.tutoriais;
DROP POLICY IF EXISTS "Usuários autenticados podem ver todos os tutoriais" ON public.tutoriais;
CREATE POLICY "Admins can insert tutorials" ON public.tutoriais FOR INSERT TO authenticated
WITH CHECK (public.has_role(auth.uid(), 'admin'::app_role));
CREATE POLICY "Admins can update tutorials" ON public.tutoriais FOR UPDATE TO authenticated
USING (public.has_role(auth.uid(), 'admin'::app_role))
WITH CHECK (public.has_role(auth.uid(), 'admin'::app_role));
CREATE POLICY "Admins can delete tutorials" ON public.tutoriais FOR DELETE TO authenticated
USING (public.has_role(auth.uid(), 'admin'::app_role));
CREATE POLICY "Admins can view all tutorials" ON public.tutoriais FOR SELECT TO authenticated
USING (public.has_role(auth.uid(), 'admin'::app_role));

-- 7. tutoriais_fiscais: admin-only writes
DROP POLICY IF EXISTS "Auth users can delete fiscal tutorials" ON public.tutoriais_fiscais;
DROP POLICY IF EXISTS "Auth users can insert fiscal tutorials" ON public.tutoriais_fiscais;
DROP POLICY IF EXISTS "Auth users can update fiscal tutorials" ON public.tutoriais_fiscais;
DROP POLICY IF EXISTS "Auth users can view all fiscal tutorials" ON public.tutoriais_fiscais;
CREATE POLICY "Admins can insert fiscal tutorials" ON public.tutoriais_fiscais FOR INSERT TO authenticated
WITH CHECK (public.has_role(auth.uid(), 'admin'::app_role));
CREATE POLICY "Admins can update fiscal tutorials" ON public.tutoriais_fiscais FOR UPDATE TO authenticated
USING (public.has_role(auth.uid(), 'admin'::app_role))
WITH CHECK (public.has_role(auth.uid(), 'admin'::app_role));
CREATE POLICY "Admins can delete fiscal tutorials" ON public.tutoriais_fiscais FOR DELETE TO authenticated
USING (public.has_role(auth.uid(), 'admin'::app_role));
CREATE POLICY "Admins can view all fiscal tutorials" ON public.tutoriais_fiscais FOR SELECT TO authenticated
USING (public.has_role(auth.uid(), 'admin'::app_role));

-- 8. Storage buckets: admin-only writes
DO $$
DECLARE pol record;
BEGIN
  FOR pol IN
    SELECT policyname FROM pg_policies
    WHERE schemaname = 'storage' AND tablename = 'objects'
      AND cmd IN ('INSERT','UPDATE','DELETE','ALL')
      AND (qual ILIKE '%logos%' OR with_check ILIKE '%logos%'
           OR qual ILIKE '%balancas_page_images%' OR with_check ILIKE '%balancas_page_images%')
  LOOP
    EXECUTE format('DROP POLICY IF EXISTS %I ON storage.objects', pol.policyname);
  END LOOP;
END $$;

CREATE POLICY "Admins can upload branding assets" ON storage.objects FOR INSERT TO authenticated
WITH CHECK (bucket_id IN ('logos','balancas_page_images') AND public.has_role(auth.uid(), 'admin'::app_role));
CREATE POLICY "Admins can update branding assets" ON storage.objects FOR UPDATE TO authenticated
USING (bucket_id IN ('logos','balancas_page_images') AND public.has_role(auth.uid(), 'admin'::app_role))
WITH CHECK (bucket_id IN ('logos','balancas_page_images') AND public.has_role(auth.uid(), 'admin'::app_role));
CREATE POLICY "Admins can delete branding assets" ON storage.objects FOR DELETE TO authenticated
USING (bucket_id IN ('logos','balancas_page_images') AND public.has_role(auth.uid(), 'admin'::app_role));
