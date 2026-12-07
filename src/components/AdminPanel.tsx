import { useEffect, useState } from 'react';
import {
  AlertTriangle, BarChart3, CheckCircle, DollarSign, Loader2,
  LogOut, Package, PackageX, ShoppingCart, Store, Users, X,
} from 'lucide-react';
import type { Product } from '../lib/types';
import { formatBRL } from '../lib/types';
import { useAuth } from '../lib/auth';
import {
  adminDashboardStats, adminListCustomers, adminListOrders, adminListProducts,
  type DashboardStats,
} from '../lib/admin';
import ProductsSection from './admin/ProductsSection';
import OrdersSection from './admin/OrdersSection';
import StockSection from './admin/StockSection';
import CustomersSection from './admin/CustomersSection';

type Tab = 'overview' | 'products' | 'orders' | 'stock' | 'customers';

interface Props {
  onExit: () => void;
}

export default function AdminPanel({ onExit }: Props) {
  const { signOut } = useAuth();
  const [tab, setTab] = useState<Tab>('overview');
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  async function loadAll() {
    setLoading(true);
    try {
      const [s, p] = await Promise.all([adminDashboardStats(), adminListProducts()]);
      setStats(s);
      setProducts(p);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadAll();
  }, []);

  async function handleSignOut() {
    await signOut();
    onExit();
  }

  const tabs: { id: Tab; label: string; icon: typeof BarChart3 }[] = [
    { id: 'overview', label: 'Visão geral', icon: BarChart3 },
    { id: 'products', label: 'Produtos', icon: Package },
    { id: 'orders', label: 'Pedidos', icon: ShoppingCart },
    { id: 'stock', label: 'Estoque', icon: PackageX },
    { id: 'customers', label: 'Clientes', icon: Users },
  ];

  return (
    <div className="min-h-screen bg-neutral-950 text-white">
      <header className="border-b border-white/10 bg-black sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-white text-black rounded-lg flex items-center justify-center font-black text-xs tracking-tighter">LG</div>
            <span className="font-bold hidden sm:inline">Painel LG GAMES</span>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={onExit}
              className="flex items-center gap-1.5 text-xs text-neutral-400 hover:text-white border border-white/15 rounded-lg px-3 py-2 transition-colors"
            >
              <Store className="w-3.5 h-3.5" /> Ver loja
            </button>
            <button
              onClick={handleSignOut}
              className="flex items-center gap-1.5 text-xs text-neutral-400 hover:text-white border border-white/15 rounded-lg px-3 py-2 transition-colors"
            >
              <LogOut className="w-3.5 h-3.5" /> Sair
            </button>
          </div>
        </div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-3 flex gap-2 overflow-x-auto">
          {tabs.map((t) => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`flex items-center gap-1.5 text-xs font-medium rounded-lg px-3 py-2 whitespace-nowrap transition-colors ${
                tab === t.id ? 'bg-white text-black' : 'text-neutral-400 hover:text-white hover:bg-white/5'
              }`}
            >
              <t.icon className="w-3.5 h-3.5" /> {t.label}
            </button>
          ))}
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {loading ? (
          <div className="flex items-center justify-center py-24">
            <Loader2 className="w-6 h-6 animate-spin text-neutral-500" />
          </div>
        ) : (
          <>
            {tab === 'overview' && stats && <Overview stats={stats} />}
            {tab === 'products' && <ProductsSection products={products} reload={loadAll} />}
            {tab === 'orders' && <OrdersSection />}
            {tab === 'stock' && <StockSection products={products} reload={loadAll} />}
            {tab === 'customers' && <CustomersSection />}
          </>
        )}
      </main>
    </div>
  );
}

function Overview({ stats }: { stats: DashboardStats }) {
  const cards = [
    { label: 'Receita confirmada', value: formatBRL(stats.revenue), icon: DollarSign },
    { label: 'Pedidos pendentes', value: String(stats.pendingCount), icon: AlertTriangle },
    { label: 'Pedidos pagos/entregues', value: String(stats.paidCount), icon: CheckCircle },
    { label: 'Pedidos cancelados', value: String(stats.canceledCount), icon: X },
  ];
  return (
    <div className="space-y-8">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {cards.map((c) => (
          <div key={c.label} className="bg-neutral-900 border border-white/10 rounded-2xl p-5">
            <c.icon className="w-5 h-5 text-neutral-400 mb-3" />
            <p className="text-2xl font-bold">{c.value}</p>
            <p className="text-xs text-neutral-500 mt-1">{c.label}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="bg-neutral-900 border border-white/10 rounded-2xl p-5">
          <h3 className="text-sm font-semibold mb-4">Resumo da loja</h3>
          <dl className="space-y-3 text-sm">
            <div className="flex justify-between"><dt className="text-neutral-400">Produtos ativos</dt><dd>{stats.productCount}</dd></div>
            <div className="flex justify-between"><dt className="text-neutral-400">Total de pedidos</dt><dd>{stats.orderCount}</dd></div>
            <div className="flex justify-between"><dt className="text-neutral-400">Clientes cadastrados</dt><dd>{stats.customerCount}</dd></div>
          </dl>
        </div>

        <div className="bg-neutral-900 border border-white/10 rounded-2xl p-5">
          <h3 className="text-sm font-semibold mb-4 flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-amber-400" /> Estoque baixo
          </h3>
          {stats.lowStock.length === 0 ? (
            <p className="text-neutral-500 text-sm">Nenhum produto com estoque baixo.</p>
          ) : (
            <ul className="space-y-2 text-sm">
              {stats.lowStock.map((p) => (
                <li key={p.id} className="flex justify-between">
                  <span className="text-neutral-300 truncate mr-3">{p.name}</span>
                  <span className="text-amber-400 font-medium">{p.stock} un.</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
