import { useCallback, useEffect, useState } from 'react';
import Header from './components/Header';
import Hero from './components/Hero';
import ProductCard from './components/ProductCard';
import ProductModal from './components/ProductModal';
import CartCheckout from './components/CartCheckout';
import Footer from './components/Footer';
import AdminLogin from './components/AdminLogin';
import AdminPanel from './components/AdminPanel';
import { AuthProvider, useAuth } from './lib/auth';
import { fetchActiveProducts } from './lib/store';
import type { CartItem, Order, Product } from './lib/types';

type View = 'store' | 'admin-login' | 'admin-panel';

function StoreApp() {
  const { session } = useAuth();
  const [view, setView] = useState<View>('store');
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selected, setSelected] = useState<Product | null>(null);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const loadProducts = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setProducts(await fetchActiveProducts());
    } catch (e) {
      setError('Não foi possível carregar o catálogo. Recarregue a página.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadProducts();
  }, [loadProducts]);

  useEffect(() => {
    if (session && view === 'admin-login') setView('admin-panel');
  }, [session, view]);

  function addToCart(p: Product) {
    setCart((prev) => {
      const found = prev.find((it) => it.product.id === p.id);
      if (found) {
        return prev.map((it) =>
          it.product.id === p.id ? { ...it, quantity: it.quantity + 1 } : it,
        );
      }
      return [...prev, { product: p, quantity: 1 }];
    });
    setSelected(null);
    setToast(`${p.name} adicionado ao carrinho`);
    setTimeout(() => setToast(null), 2500);
  }

  function removeFromCart(productId: string) {
    setCart((prev) => prev.filter((it) => it.product.id !== productId));
  }

  function changeQuantity(productId: string, delta: number) {
    setCart((prev) =>
      prev
        .map((it) =>
          it.product.id === productId ? { ...it, quantity: Math.max(0, it.quantity + delta) } : it,
        )
        .filter((it) => it.quantity > 0),
    );
  }

  const featured = products.find((p) => p.is_featured) ?? products[0] ?? null;
  const bestSellers = products.filter((p) => p.is_best_seller);
  const offers = products.filter((p) => p.is_on_offer);
  const cartCount = cart.reduce((s, it) => s + it.quantity, 0);

  if (view === 'admin-login') {
    return <AdminLogin onSuccess={() => setView('admin-panel')} onCancel={() => setView('store')} />;
  }

  if (view === 'admin-panel') {
    return <AdminPanel onExit={() => setView('store')} />;
  }

  return (
    <div className="min-h-screen bg-black">
      <Header
        hero={featured ? { name: featured.name, image: featured.image_url } : null}
        cartCount={cartCount}
        onCartClick={() => setCartOpen(true)}
        onAdminClick={() => setView(session ? 'admin-panel' : 'admin-login')}
      />

      {featured ? (
        <Hero heroName={featured.name} heroImage={featured.image_url} />
      ) : (
        <div className="h-40" />
      )}

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-20">
        {loading && (
          <div className="flex justify-center py-20">
            <div className="w-8 h-8 border-2 border-white/20 border-t-white rounded-full animate-spin" />
          </div>
        )}

        {error && (
          <div className="bg-red-950/40 border border-red-500/30 text-red-300 text-sm rounded-xl px-4 py-3 text-center">
            {error}
          </div>
        )}

        {!loading && !error && products.length === 0 && (
          <p className="text-neutral-500 text-center py-20">
            Nenhum produto disponível no momento.
          </p>
        )}

        {!loading && bestSellers.length > 0 && (
          <section id="mais-vendidos">
            <div className="flex items-end justify-between mb-8">
              <div>
                <h2 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">Mais vendidos</h2>
                <p className="text-neutral-500 text-sm mt-1">Os títulos preferidos da galera.</p>
              </div>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
              {bestSellers.map((p) => (
                <ProductCard
                  key={p.id}
                  product={p}
                  onAdd={addToCart}
                  onView={setSelected}
                  soldOut={p.stock === 0}
                />
              ))}
            </div>
          </section>
        )}

        {!loading && offers.length > 0 && (
          <section id="ofertas">
            <div className="flex items-end justify-between mb-8">
              <div>
                <h2 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">Ofertas especiais</h2>
                <p className="text-neutral-500 text-sm mt-1">Descontos por tempo limitado.</p>
              </div>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
              {offers.map((p) => (
                <ProductCard
                  key={p.id}
                  product={p}
                  onAdd={addToCart}
                  onView={setSelected}
                  soldOut={p.stock === 0}
                />
              ))}
            </div>
          </section>
        )}
      </main>

      <Footer onAdminClick={() => setView(session ? 'admin-panel' : 'admin-login')} />

      {selected && (
        <ProductModal product={selected} onClose={() => setSelected(null)} onAdd={addToCart} />
      )}

      {cartOpen && (
        <CartCheckout
          cart={cart}
          onRemove={removeFromCart}
          onQuantity={changeQuantity}
          onClose={() => setCartOpen(false)}
          onOrderCreated={(o: Order) => setCart([])}
        />
      )}

      {toast && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 bg-white text-black text-sm font-medium rounded-full px-5 py-2.5 shadow-2xl">
          {toast}
        </div>
      )}
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <StoreApp />
    </AuthProvider>
  );
}
