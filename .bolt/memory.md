# Project memory

## Product intent & audience

- **LG GAMES** — e-commerce de jogos digitais (chaves/ativáveis), inspirado no site original `level-up-game-market.lovable.app`, que está sendo recriado e estendido.
- Público: gamers brasileiros (preços em R$, checkout com CPF, Pix/cartão).
- Fase atual: loja funcional + painel administrativo real (não demonstração) com banco, autenticação e segurança.

## Brand personality & voice

- Identidade "gamer premium" em preto e branco, herdada do site original.
- Tom institucional/comercial; seções de vitrine nomeadas como no original: "Mais vendidos", "Ofertas especiais", rodapé institucional.

## Visual design & UX direction

- Paleta monocromática preto/branco; estética premium gamer (sem cores de marca).
- Estrutura preservada do original: hero em destaque (GTA VI), seções de vitrine, cards de produto com preço cheio riscado + preço promocional, selos de plataforma, rodapé institucional.
- Responsivo para mobile e desktop (requisito explícito do usuário).
- Padrões em uso: modal de detalhes do produto, carrinho com quantidades, checkout em etapas (dados do cliente → pagamento), número do pedido exibido ao final.
- Admin usa layout de painel com visão geral (cards de métricas), listas filtráveis com detalhes expansíveis e ações rápidas (+1/−1 no estoque).
- Stack visual: JSX + Tailwind + lucide-react (conforme `.bolt/prompt`).

## Decisions, constraints & rationale

- Funcionalidades reais exigidas: banco de dados com schema (produtos, clientes, pedidos, itens de pedido, movimentações de estoque) e autenticação segura; todas as escritas do painel exigem sessão autenticada; anônimos só leem catálogo ativo e criam pedidos.
- Catálogo semeado com os 9 jogos do site original; produtos têm nome, imagem, descrição, preço, desconto, plataforma, estoque, flags de destaque/ativo.
- Pedidos com status: pago, pendente, cancelado (além de "entregue"); Pix preparado para conciliação via campo de identificação de pagamento — gateway real ainda não conectado.
- Admin acessível via botão "Admin" no header/rodapé.
- Regras de segurança a nível de banco ativas em todas as tabelas; dados de clientes/pedidos não expostos publicamente.
- **Correção de login (erro 500 "Database error querying schema")**: usuários criados manualmente com campos internos vazios/tokens nulos ou telefone como string vazia duplicada quebravam o servidor de login do Supabase. Corrigido normalizando admin e novos usuários exatamente no formato nativo do Supabase (telefone nulo, registro de identidade completo, e-mail confirmado, senha válida).
- Usuários do painel criados: admin inicial (`admin@lggames.com.br`) e `lucas@lggames.com.br` / senha `10203040`.
- Build e verificação de tipos passam sem erros; design original deve ser preservado em mudanças futuras.

## Open questions & assumptions

- Senhas iniciais (admin e do Lucas, ambas fracas) ainda pendentes de troca pelo usuário.
- Integração com gateway Pix real (confirmação automática) ainda não feita — apenas preparada.
- Presume-se que o catálogo será gerido pelo admin (CRUD completo), sem necessidade de importações externas por enquanto.
- Pendente confirmar: necessidade de recuperação de senha, múltiplos admins, ou relatórios avançados de vendas.