import { useEffect, useState } from 'react';
import { History, Loader2, Minus, Plus } from 'lucide-react';
import type { Product, StockMovement } from '../../lib/types';
import { formatDate } from '../../lib/types';
import { adminAdjustStock, adminListStockMovements } from '../../lib/admin';

interface Props {
  products: Product[];
  reload: () => Promise<void>;
}

export default function StockSection({ products, reload }: Props) {
  const [movements, setMovements] = useState<StockMovement[]>([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState<string | null>(null);

  async function load() {
    setLoading(true);
    try {
      setMovements(await adminListStockMovements());
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function adjust(productId: string, change: number) {
    setBusy(productId + change);
    try {
      await adminAdjustStock(productId, change, change > 0 ? 'Entrada manual' : 'Baixa manual');
      await Promise.all([load(), reload()]);
    } catch (e) {
      window.alert('Não foi possível ajustar o estoque.');
    } finally {
      setBusy(null);
    }
  }

  const tracked = products.filter((p) => p.stock >= 0);

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-lg font-bold mb-6">Estoque por produto</h2>
        {tracked.length === 0 ? (
          <div className="bg-neutral-900 border border-white/10 rounded-2xl p-10 text-center text-neutral-500 text-sm">
            Nenhum produto com controle de estoque. Configure um estoque finito na edição do produto.
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {tracked.map((p) => (
              <div key={p.id} className="bg-neutral-900 border border-white/10 rounded-2xl p-4 flex items-center gap-3">
                <img src={p.image_url} alt="" className="w-12 h-12 rounded-lg object-cover" />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate">{p.name}</p>
                  <p className={`text-xs ${p.stock <= 5 ? 'text-amber-400' : 'text-neutral-400'}`}>
                    {p.stock} unidade{p.stock !== 1 ? 's' : ''}
                  </p>
                </div>
                <div className="flex flex-col gap-1">
                  <button
                    onClick={() => adjust(p.id, 1)}
                    disabled={busy === p.id + '1'}
                    className="w-8 h-8 rounded-lg border border-white/20 flex items-center justify-center hover:bg-white/10 transition-colors disabled:opacity-40"
                    title="Adicionar 1"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => adjust(p.id, -1)}
                    disabled={busy === p.id + '-1' || p.stock === 0}
                    className="w-8 h-8 rounded-lg border border-white/20 flex items-center justify-center hover:bg-white/10 transition-colors disabled:opacity-40"
                    title="Remover 1"
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div>
        <h2 className="text-lg font-bold mb-4 flex items-center gap-2">
          <History className="w-5 h-5" /> Últimas movimentações
        </h2>
        {loading ? (
          <div className="flex justify-center py-10">
            <Loader2 className="w-5 h-5 animate-spin text-neutral-500" />
          </div>
        ) : movements.length === 0 ? (
          <p className="text-neutral-500 text-sm">Nenhuma movimentação registrada.</p>
        ) : (
          <div className="bg-neutral-900 border border-white/10 rounded-2xl divide-y divide-white/5">
            {movements.slice(0, 20).map((m) => {
              const product = products.find((p) => p.id === m.product_id);
              return (
                <div key={m.id} className="px-5 py-3 flex items-center justify-between gap-4 text-sm">
                  <div className="min-w-0">
                    <p className="truncate">{product?.name ?? 'Produto removido'}</p>
                    <p className="text-xs text-neutral-500">{m.reason} · {formatDate(m.created_at)}</p>
                  </div>
                  <span className={`font-semibold ${m.change > 0 ? 'text-emerald-400' : 'text-red-400'}`}>
                    {m.change > 0 ? `+${m.change}` : m.change}
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
