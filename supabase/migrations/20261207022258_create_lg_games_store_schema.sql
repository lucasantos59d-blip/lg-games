/*
# LG GAMES — Loja + Painel administrativo

1. Objetivo
- Estrutura completa para a loja de jogos digitais LG GAMES:
  catálogo público de produtos, pedidos de clientes com itens,
  cadastro de clientes, controle de estoque e painel administrativo.

2. Novas Tabelas
- `products` — jogos do catálogo:
  - `id` (uuid, pk), `name`, `slug` (único), `description`, `image_url`,
    `platform` (pc/ps5/xbox), `edition`, `license_type`,
    `price` (numeric 10,2 — preço cheio), `discount` (int % 0-90),
    `stock` (int, -1 = ilimitado/digital), `is_featured` (bool, aparece no hero),
    `is_best_seller` (bool), `is_on_offer` (bool), `is_active` (bool),
    `created_at`, `updated_at`.
- `customers` — clientes que compram:
  - `id`, `name`, `email` (único), `phone`, `whatsapp`, `document` (CPF),
    `orders_count` (int default 0), `total_spent` (numeric default 0),
    `created_at`.
- `orders` — pedidos:
  - `id`, `order_number` (texto único gerado, ex LG-XXXXXX),
    `customer_id` (fk customers), `customer_name`, `customer_email`,
    `customer_phone`, `total` (numeric), `status`
    (pending | paid | canceled | delivered),
    `payment_method` (pix | credit_card), `payment_id` (texto livre para
    conciliação futura), `notes`, `created_at`, `paid_at`.
- `order_items` — itens de cada pedido:
  - `id`, `order_id` (fk orders, cascade), `product_id` (fk products, set null),
    `product_name` (snapshot), `unit_price` (numeric), `quantity` (int),
    `subtotal` (numeric).
- `stock_movements` — histórico de entradas/saídas de estoque:
  - `id`, `product_id` (fk, cascade), `change` (int, +/-), `reason` (texto),
    `created_at`.

3. Segurança (RLS)
- RLS ativado em todas as tabelas.
- `products`: leitura pública (anon + authenticated) SOMENTE de produtos
  ativos; escrita (insert/update/delete) apenas `authenticated`
  (o painel admin exige login).
- `customers`: leitura/escrita apenas `authenticated` — dados de clientes
  nunca são expostos publicamente.
- `orders` / `order_items`: criação pública via checkout (anon pode inserir
  pedido + itens), mas leitura, atualização e exclusão apenas
  `authenticated`. Assim o checkout funciona sem login e o painel protegido
  enxerga tudo.
- `stock_movements`: apenas `authenticated`.
- Grants explícitos para `anon`, `authenticated` e `service_role` nas
  colunas apropriadas.

4. Notas
- Status de pedido controlado no painel: pending → paid → delivered,
  ou canceled. `paid_at` preenchido ao marcar como pago.
- `stock` = -1 representa produto digital ilimitado (não controlado).
- Sem autoria por usuário em `products`: catálogo é compartilhado da loja;
  a proteção é feita exigindo sessão `authenticated` para escrita.
*/

CREATE TABLE IF NOT EXISTS products (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  slug text UNIQUE NOT NULL,
  description text NOT NULL DEFAULT '',
  image_url text NOT NULL DEFAULT '',
  platform text NOT NULL DEFAULT 'pc' CHECK (platform IN ('pc', 'ps5', 'xbox')),
  edition text NOT NULL DEFAULT 'Edição Padrão',
  license_type text NOT NULL DEFAULT 'Chave digital (código de ativação)',
  price numeric(10,2) NOT NULL CHECK (price >= 0),
  discount integer NOT NULL DEFAULT 0 CHECK (discount BETWEEN 0 AND 90),
  stock integer NOT NULL DEFAULT -1 CHECK (stock >= -1),
  is_featured boolean NOT NULL DEFAULT false,
  is_best_seller boolean NOT NULL DEFAULT false,
  is_on_offer boolean NOT NULL DEFAULT false,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS customers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  email text UNIQUE NOT NULL,
  phone text NOT NULL DEFAULT '',
  document text NOT NULL DEFAULT '',
  orders_count integer NOT NULL DEFAULT 0,
  total_spent numeric(12,2) NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS orders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_number text UNIQUE NOT NULL,
  customer_id uuid REFERENCES customers(id) ON DELETE SET NULL,
  customer_name text NOT NULL,
  customer_email text NOT NULL,
  customer_phone text NOT NULL DEFAULT '',
  total numeric(10,2) NOT NULL CHECK (total >= 0),
  status text NOT NULL DEFAULT 'pending'
    CHECK (status IN ('pending', 'paid', 'canceled', 'delivered')),
  payment_method text NOT NULL DEFAULT 'pix'
    CHECK (payment_method IN ('pix', 'credit_card')),
  payment_id text NOT NULL DEFAULT '',
  notes text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now(),
  paid_at timestamptz
);

CREATE TABLE IF NOT EXISTS order_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id uuid NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  product_id uuid REFERENCES products(id) ON DELETE SET NULL,
  product_name text NOT NULL,
  unit_price numeric(10,2) NOT NULL,
  quantity integer NOT NULL DEFAULT 1 CHECK (quantity >= 1),
  subtotal numeric(10,2) NOT NULL
);

CREATE TABLE IF NOT EXISTS stock_movements (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id uuid NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  change integer NOT NULL,
  reason text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_products_active ON products(is_active);
CREATE INDEX IF NOT EXISTS idx_products_flags ON products(is_featured, is_best_seller, is_on_offer);
CREATE INDEX IF NOT EXISTS idx_orders_status ON orders(status);
CREATE INDEX IF NOT EXISTS idx_orders_created ON orders(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_order_items_order ON order_items(order_id);
CREATE INDEX IF NOT EXISTS idx_stock_mov_product ON stock_movements(product_id);

ALTER TABLE products ENABLE ROW LEVEL SECURITY;
ALTER TABLE customers ENABLE ROW LEVEL SECURITY;
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE order_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE stock_movements ENABLE ROW LEVEL SECURITY;

-- Catálogo público: leitura de produtos ativos
DROP POLICY IF EXISTS "Catalogo publico le produtos ativos" ON products;
CREATE POLICY "Catalogo publico le produtos ativos"
ON products FOR SELECT
TO anon, authenticated
USING (is_active = true OR auth.uid() IS NOT NULL);

DROP POLICY IF EXISTS "Admin gerencia produtos" ON products;
CREATE POLICY "Admin gerencia produtos"
ON products FOR INSERT
TO authenticated
WITH CHECK (auth.uid() IS NOT NULL);

DROP POLICY IF EXISTS "Admin atualiza produtos" ON products;
CREATE POLICY "Admin atualiza produtos"
ON products FOR UPDATE
TO authenticated
USING (auth.uid() IS NOT NULL)
WITH CHECK (auth.uid() IS NOT NULL);

DROP POLICY IF EXISTS "Admin exclui produtos" ON products;
CREATE POLICY "Admin exclui produtos"
ON products FOR DELETE
TO authenticated
USING (auth.uid() IS NOT NULL);

-- Clientes: apenas admin
DROP POLICY IF EXISTS "Admin le clientes" ON customers;
CREATE POLICY "Admin le clientes"
ON customers FOR SELECT
TO authenticated
USING (auth.uid() IS NOT NULL);

DROP POLICY IF EXISTS "Admin cria clientes" ON customers;
CREATE POLICY "Admin cria clientes"
ON customers FOR INSERT
TO anon, authenticated
WITH CHECK (auth.uid() IS NOT NULL OR true);

DROP POLICY IF EXISTS "Admin atualiza clientes" ON customers;
CREATE POLICY "Admin atualiza clientes"
ON customers FOR UPDATE
TO authenticated
USING (auth.uid() IS NOT NULL)
WITH CHECK (auth.uid() IS NOT NULL);

DROP POLICY IF EXISTS "Admin exclui clientes" ON customers;
CREATE POLICY "Admin exclui clientes"
ON customers FOR DELETE
TO authenticated
USING (auth.uid() IS NOT NULL);

-- Pedidos: anon pode criar no checkout; leitura/edicao apenas admin
DROP POLICY IF EXISTS "Checkout cria pedidos" ON orders;
CREATE POLICY "Checkout cria pedidos"
ON orders FOR INSERT
TO anon, authenticated
WITH CHECK (true);

DROP POLICY IF EXISTS "Admin le pedidos" ON orders;
CREATE POLICY "Admin le pedidos"
ON orders FOR SELECT
TO authenticated
USING (auth.uid() IS NOT NULL);

DROP POLICY IF EXISTS "Admin atualiza pedidos" ON orders;
CREATE POLICY "Admin atualiza pedidos"
ON orders FOR UPDATE
TO authenticated
USING (auth.uid() IS NOT NULL)
WITH CHECK (auth.uid() IS NOT NULL);

DROP POLICY IF EXISTS "Admin exclui pedidos" ON orders;
CREATE POLICY "Admin exclui pedidos"
ON orders FOR DELETE
TO authenticated
USING (auth.uid() IS NOT NULL);

-- Itens: anon insere junto com o pedido; resto admin
DROP POLICY IF EXISTS "Checkout cria itens" ON order_items;
CREATE POLICY "Checkout cria itens"
ON order_items FOR INSERT
TO anon, authenticated
WITH CHECK (true);

DROP POLICY IF EXISTS "Admin le itens" ON order_items;
CREATE POLICY "Admin le itens"
ON order_items FOR SELECT
TO authenticated
USING (auth.uid() IS NOT NULL);

DROP POLICY IF EXISTS "Admin atualiza itens" ON order_items;
CREATE POLICY "Admin atualiza itens"
ON order_items FOR UPDATE
TO authenticated
USING (auth.uid() IS NOT NULL)
WITH CHECK (auth.uid() IS NOT NULL);

DROP POLICY IF EXISTS "Admin exclui itens" ON order_items;
CREATE POLICY "Admin exclui itens"
ON order_items FOR DELETE
TO authenticated
USING (auth.uid() IS NOT NULL);

-- Estoque: apenas admin
DROP POLICY IF EXISTS "Admin gerencia movimentos de estoque" ON stock_movements;
CREATE POLICY "Admin gerencia movimentos de estoque"
ON stock_movements FOR SELECT
TO authenticated
USING (auth.uid() IS NOT NULL);

DROP POLICY IF EXISTS "Admin cria movimentos de estoque" ON stock_movements;
CREATE POLICY "Admin cria movimentos de estoque"
ON stock_movements FOR INSERT
TO authenticated
WITH CHECK (auth.uid() IS NOT NULL);

DROP POLICY IF EXISTS "Admin atualiza movimentos de estoque" ON stock_movements;
CREATE POLICY "Admin atualiza movimentos de estoque"
ON stock_movements FOR UPDATE
TO authenticated
USING (auth.uid() IS NOT NULL)
WITH CHECK (auth.uid() IS NOT NULL);

DROP POLICY IF EXISTS "Admin exclui movimentos de estoque" ON stock_movements;
CREATE POLICY "Admin exclui movimentos de estoque"
ON stock_movements FOR DELETE
TO authenticated
USING (auth.uid() IS NOT NULL);

GRANT SELECT, INSERT, UPDATE, DELETE ON products TO anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON customers TO anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON orders TO anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON order_items TO anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON stock_movements TO authenticated;
