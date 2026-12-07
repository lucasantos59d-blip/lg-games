import { useEffect, useState } from 'react';
import { Loader2, Trash2 } from 'lucide-react';
import type { Customer, Order } from '../../lib/types';
import { formatDate, formatBRL } from '../../lib/types';
import { adminDeleteCustomer, adminListCustomers, adminListOrders } from '../../lib/admin';

export default function CustomersSection() {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const [c, o] = await Promise.all([adminListCustomers(), adminListOrders()]);
        setCustomers(c);
        setOrders(o);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  async function remove(c: Customer) {
    if (!window.confirm(`Excluir cliente "${c.name}"? O histórico de pedidos será mantido.`)) return;
    try {
      await adminDeleteCustomer(c.id);
      setCustomers((prev) => prev.filter((x) => x.id !== c.id));
    } catch (e) {
      window.alert('Não foi possível excluir o cliente.');
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-24">
        <Loader2 className="w-6 h-6 animate-spin text-neutral-500" />
      </div>
    );
  }

  return (
    <div>
      <h2 className="text-lg font-bold mb-6">Clientes ({customers.length})</h2>

      {customers.length === 0 ? (
        <div className="bg-neutral-900 border border-white/10 rounded-2xl p-10 text-center text-neutral-500 text-sm">
          Nenhum cliente cadastrado ainda. Clientes aparecem aqui após o primeiro pedido.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {customers.map((c) => {
            const custOrders = orders.filter((o) => o.customer_email === c.email);
            return (
              <div key={c.id} className="bg-neutral-900 border border-white/10 rounded-2xl p-5">
                <div className="flex items-start justify-between mb-3">
                  <div className="min-w-0">
                    <p className="font-semibold text-sm truncate">{c.name}</p>
                    <p className="text-xs text-neutral-400 truncate">{c.email}</p>
                    {c.phone && <p className="text-xs text-neutral-500">{c.phone}</p>}
                  </div>
                  <button
                    onClick={() => remove(c)}
                    className="p-2 text-neutral-500 hover:text-red-400 rounded-lg hover:bg-white/5 transition-colors"
                    title="Excluir"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
                <div className="grid grid-cols-2 gap-2 text-center">
                  <div className="bg-white/5 rounded-xl py-2">
                    <p className="text-lg font-bold">{custOrders.length}</p>
                    <p className="text-[10px] text-neutral-500">pedidos</p>
                  </div>
                  <div className="bg-white/5 rounded-xl py-2">
                    <p className="text-lg font-bold">{formatBRL(Number(c.total_spent))}</p>
                    <p className="text-[10px] text-neutral-500">total gasto</p>
                  </div>
                </div>
                <p className="text-[10px] text-neutral-600 mt-3">Cliente desde {formatDate(c.created_at)}</p>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
