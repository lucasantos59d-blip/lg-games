import { useEffect, useState } from 'react';
import { Loader2, Mail, Phone } from 'lucide-react';
import type { Order, OrderStatus } from '../../lib/types';
import { ORDER_STATUS_LABEL, formatDate, formatBRL } from '../../lib/types';
import { adminListOrders, adminUpdateOrderStatus } from '../../lib/admin';

const STATUS_STYLE: Record<OrderStatus, string> = {
  pending: 'border-amber-500/40 text-amber-400',
  paid: 'border-emerald-500/40 text-emerald-400',
  delivered: 'border-sky-500/40 text-sky-400',
  canceled: 'border-red-500/40 text-red-400',
};

const NEXT_STATUS: Record<OrderStatus, OrderStatus[]> = {
  pending: ['paid', 'canceled'],
  paid: ['delivered', 'canceled'],
  delivered: [],
  canceled: ['pending'],
};

export default function OrdersSection() {
  const [orders, setOrders] = useState<(Order & { items?: { product_name: string; quantity: number; unit_price: number }[] })[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<OrderStatus | 'all'>('all');
  const [expanded, setExpanded] = useState<string | null>(null);

  async function load() {
    setLoading(true);
    try {
      setOrders(await adminListOrders());
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function setStatus(order: Order, status: OrderStatus) {
    await adminUpdateOrderStatus(order.id, status);
    await load();
  }

  const filtered = filter === 'all' ? orders : orders.filter((o) => o.status === filter);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-24">
        <Loader2 className="w-6 h-6 animate-spin text-neutral-500" />
      </div>
    );
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
        <h2 className="text-lg font-bold">Pedidos ({orders.length})</h2>
        <div className="flex gap-2 overflow-x-auto">
          {(['all', 'pending', 'paid', 'delivered', 'canceled'] as const).map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`text-xs rounded-lg px-3 py-1.5 border transition-colors whitespace-nowrap ${
                filter === f ? 'bg-white text-black border-white' : 'border-white/15 text-neutral-400 hover:text-white'
              }`}
            >
              {f === 'all' ? 'Todos' : ORDER_STATUS_LABEL[f]}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="bg-neutral-900 border border-white/10 rounded-2xl p-10 text-center text-neutral-500 text-sm">
          Nenhum pedido encontrado.
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((o) => (
            <div key={o.id} className="bg-neutral-900 border border-white/10 rounded-2xl overflow-hidden">
              <button
                onClick={() => setExpanded(expanded === o.id ? null : o.id)}
                className="w-full px-5 py-4 flex items-center justify-between gap-4 hover:bg-white/[0.03] transition-colors text-left"
              >
                <div className="min-w-0">
                  <p className="font-semibold text-sm">{o.order_number}</p>
                  <p className="text-xs text-neutral-400 truncate">{o.customer_name} · {formatDate(o.created_at)}</p>
                </div>
                <div className="flex items-center gap-3 shrink-0">
                  <span className="font-bold text-sm">{formatBRL(Number(o.total))}</span>
                  <span className={`text-xs rounded-full px-2.5 py-1 border ${STATUS_STYLE[o.status]}`}>
                    {ORDER_STATUS_LABEL[o.status]}
                  </span>
                </div>
              </button>

              {expanded === o.id && (
                <div className="border-t border-white/10 px-5 py-4 space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
                    <div className="space-y-1.5">
                      <p className="flex items-center gap-2 text-neutral-300"><Mail className="w-3.5 h-3.5 text-neutral-500" /> {o.customer_email}</p>
                      {o.customer_phone && (
                        <p className="flex items-center gap-2 text-neutral-300"><Phone className="w-3.5 h-3.5 text-neutral-500" /> {o.customer_phone}</p>
                      )}
                      <p className="text-neutral-500 text-xs">
                        Pagamento: {o.payment_method === 'pix' ? 'Pix' : 'Cartão de crédito'}
                      </p>
                    </div>
                    <div className="bg-white/5 rounded-xl p-3">
                      <p className="text-xs text-neutral-400 mb-2">Itens</p>
                      <ul className="space-y-1 text-sm">
                        {(o.items ?? []).map((it, i) => (
                          <li key={i} className="flex justify-between gap-4">
                            <span className="text-neutral-300 truncate">{it.quantity}× {it.product_name}</span>
                            <span className="text-neutral-400">{formatBRL(Number(it.unit_price) * it.quantity)}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2 pt-1">
                    {NEXT_STATUS[o.status].map((next) => (
                      <button
                        key={next}
                        onClick={() => setStatus(o, next)}
                        className={`text-xs font-medium rounded-lg px-3 py-2 border transition-colors ${STATUS_STYLE[next]} hover:bg-white/5`}
                      >
                        Marcar como {ORDER_STATUS_LABEL[next].toLowerCase()}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
