/*
# Sistema de Suporte LG GAMES (chamados + respostas)

1. Objetivo
- Permitir que clientes abram chamados de suporte pela "Central de Suporte"
  e que a equipe autorizada atenda pelo "Painel de Suporte".

2. Novas Tabelas
- `support_tickets` — chamados:
  - `id` (uuid, pk), `ticket_number` (texto único, ex SUP-XXXXXX),
    `requester_email` (identifica o autor pelo e-mail informado no
    formulário; sem exigir cadastro do cliente), `requester_name`,
    `category` (tecnico | pagamentos | conta | jogos | outros),
    `subject`, `message`, `order_number` (opcional, para contexto),
    `status` (open | in_progress | resolved),
    `created_at`, `updated_at`.
- `support_replies` — respostas da equipe ou do cliente (thread):
  - `id`, `ticket_id` (fk support_tickets, cascade), `author_role`
    ('user' | 'support'), `author_name`, `message`, `created_at`.

3. Segurança (RLS)
- RLS ativado em ambas as tabelas.
- `support_tickets`:
  - anon/authenticated podem CRIAR chamados (formulário público).
  - Leitura: chamados são visíveis se o e-mail do autor (JWT do visitante
    logado) corresponde ao `requester_email` — para o histórico do usuário —
    OU se o usuário pertence à equipe de suporte (função `is_support_agent()`
    checando o campo `role` do usuário autenticado).
  - Atualização de status: apenas equipe de suporte.
  - Exclusão: apenas equipe de suporte.
- `support_replies`:
  - Leitura com a mesma regra de visibilidade dos chamados.
  - Criação: autor do chamado (e-mail confere) ou equipe de suporte.
- Função `is_support_agent()` é SECURITY DEFINER para poder ler
  `raw_app_meta_data` do JWT no contexto de policy, sem recursão.
- Grants explícitos para anon, authenticated e service_role.

4. Notas
- A equipe de suporte é identificada pelo campo `role` do usuário no
  Supabase Auth com valor 'support_agent'. Usuários comuns
  (role 'authenticated') NÃO conseguem ver chamados de terceiros.
- Não há cadastro público de equipe — contas de suporte são criadas
  apenas pela administração no banco.
*/

CREATE TABLE IF NOT EXISTS support_tickets (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  ticket_number text UNIQUE NOT NULL,
  requester_email text NOT NULL,
  requester_name text NOT NULL,
  category text NOT NULL DEFAULT 'outros'
    CHECK (category IN ('tecnico', 'pagamentos', 'conta', 'jogos', 'outros')),
  subject text NOT NULL,
  message text NOT NULL,
  order_number text NOT NULL DEFAULT '',
  status text NOT NULL DEFAULT 'open'
    CHECK (status IN ('open', 'in_progress', 'resolved')),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS support_replies (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  ticket_id uuid NOT NULL REFERENCES support_tickets(id) ON DELETE CASCADE,
  author_role text NOT NULL CHECK (author_role IN ('user', 'support')),
  author_name text NOT NULL DEFAULT '',
  message text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_tickets_email ON support_tickets(requester_email);
CREATE INDEX IF NOT EXISTS idx_tickets_status ON support_tickets(status);
CREATE INDEX IF NOT EXISTS idx_tickets_created ON support_tickets(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_replies_ticket ON support_replies(ticket_id);

ALTER TABLE support_tickets ENABLE ROW LEVEL SECURITY;
ALTER TABLE support_replies ENABLE ROW LEVEL SECURITY;

-- Função helper: verifica se o usuário autenticado é da equipe de suporte
CREATE OR REPLACE FUNCTION is_support_agent()
RETURNS boolean
LANGUAGE sql
SECURITY DEFINER
SET search_path = public
STABLE
AS $$
  SELECT (
    SELECT role FROM auth.users WHERE id = auth.uid()
  ) = 'support_agent';
$$;

REVOKE EXECUTE ON FUNCTION is_support_agent() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION is_support_agent() TO authenticated;

-- Políticas support_tickets
DROP POLICY IF EXISTS "Suporte publico cria chamados" ON support_tickets;
CREATE POLICY "Suporte publico cria chamados"
ON support_tickets FOR INSERT
TO anon, authenticated
WITH CHECK (true);

DROP POLICY IF EXISTS "Suporte le propios ou equipe" ON support_tickets;
CREATE POLICY "Suporte le propios ou equipe"
ON support_tickets FOR SELECT
TO anon, authenticated
USING (
  requester_email = COALESCE((SELECT nullif(current_setting('request.jwt.claims', true)::jsonb->>'email', '')), '')
  OR is_support_agent()
);

DROP POLICY IF EXISTS "Suporte equipe atualiza chamados" ON support_tickets;
CREATE POLICY "Suporte equipe atualiza chamados"
ON support_tickets FOR UPDATE
TO authenticated
USING (is_support_agent())
WITH CHECK (is_support_agent());

DROP POLICY IF EXISTS "Suporte equipe exclui chamados" ON support_tickets;
CREATE POLICY "Suporte equipe exclui chamados"
ON support_tickets FOR DELETE
TO authenticated
USING (is_support_agent());

-- Políticas support_replies
DROP POLICY IF EXISTS "Suporte le respostas proprias ou equipe" ON support_replies;
CREATE POLICY "Suporte le respostas proprias ou equipe"
ON support_replies FOR SELECT
TO anon, authenticated
USING (
  EXISTS (
    SELECT 1 FROM support_tickets t
    WHERE t.id = ticket_id
    AND (
      t.requester_email = COALESCE((SELECT nullif(current_setting('request.jwt.claims', true)::jsonb->>'email', '')), '')
      OR is_support_agent()
    )
  )
);

DROP POLICY IF EXISTS "Suporte cria respostas autor ou equipe" ON support_replies;
CREATE POLICY "Suporte cria respostas autor ou equipe"
ON support_replies FOR INSERT
TO anon, authenticated
WITH CHECK (
  EXISTS (
    SELECT 1 FROM support_tickets t
    WHERE t.id = ticket_id
    AND (
      t.requester_email = COALESCE((SELECT nullif(current_setting('request.jwt.claims', true)::jsonb->>'email', '')), '')
      OR is_support_agent()
    )
  )
);

DROP POLICY IF EXISTS "Suporte equipe atualiza respostas" ON support_replies;
CREATE POLICY "Suporte equipe atualiza respostas"
ON support_replies FOR UPDATE
TO authenticated
USING (is_support_agent())
WITH CHECK (is_support_agent());

DROP POLICY IF EXISTS "Suporte equipe exclui respostas" ON support_replies;
CREATE POLICY "Suporte equipe exclui respostas"
ON support_replies FOR DELETE
TO authenticated
USING (is_support_agent());

GRANT SELECT, INSERT, UPDATE, DELETE ON support_tickets TO anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON support_replies TO anon, authenticated;
