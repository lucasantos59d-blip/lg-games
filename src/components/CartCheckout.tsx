import { useState } from 'react';
import { CreditCard, Loader2, Lock, QrCode, Trash2, X } from 'lucide-react';
import type { CartItem, Order } from '../lib/types';
import { discountedPrice, formatBRL } from '../lib/types';
import { createOrder } from '../lib/store';

interface Props {
  cart: CartItem[];
  onRemove: (productId: string) => void;
  onQuantity: (productId: string, delta: number) => void;
  onClose: () => void;
  onOrderCreated: (order: Order) => void;
}

export default function CartCheckout({ cart, onRemove, onQuantity, onClose, onOrderCreated }: Props) {
  const [step, setStep] = useState<'cart' | 'data' | 'done'>('cart');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [document, setDocument] = useState('');
  const [method, setMethod] = useState<'pix' | 'credit_card'>('pix');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const total = cart.reduce((s, it) => s + discountedPrice(it.product) * it.quantity, 0);

  async function submit() {
    setError(null);
    if (!name.trim() || !email.trim() || !phone.trim()) {
      setError('Preencha nome, e-mail e telefone.');
      return;
    }
    if (!/^\S+@\S+\.\S+$/.test(email)) {
      setError('E-mail inválido.');
      return;
    }
    setSaving(true);
    try {
      const order = await createOrder({
        name: name.trim(),
        email: email.trim(),
        phone: phone.trim(),
        document: document.trim(),
        paymentMethod: method,
        items: cart.map((it) => ({ product: it.product, quantity: it.quantity })),
      });
      onOrderCreated(order);
      setStep('done');
    } catch (e) {
      setError('Não foi possível criar o pedido. Tente novamente.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-end sm:items-center justify-center sm:p-4">
      <div className="bg-neutral-950 border border-white/15 w-full max-w-lg rounded-t-2xl sm:rounded-2xl max-h-[92vh] overflow-y-auto">
        <div className="sticky top-0 bg-neutral-950 border-b border-white/10 px-6 py-4 flex items-center justify-between">
          <h2 className="text-white font-bold text-lg">
            {step === 'cart' && 'Seu carrinho'}
            {step === 'data' && 'Finalizar pedido'}
            {step === 'done' && 'Pedido realizado'}
          </h2>
          <button onClick={onClose} className="text-neutral-400 hover:text-white p-1">
            <X className="w-5 h-5" />
          </button>
        </div>

        {step === 'cart' && (
          <div className="p-6">
            {cart.length === 0 ? (
              <p className="text-neutral-400 text-sm text-center py-8">
                Seu carrinho está vazio.
              </p>
            ) : (
              <>
                <div className="space-y-3 mb-6">
                  {cart.map((it) => (
                    <div key={it.product.id} className="flex gap-3 items-center bg-white/5 rounded-xl p-3">
                      <img src={it.product.image_url} alt="" className="w-14 h-14 rounded-lg object-cover" />
                      <div className="flex-1 min-w-0">
                        <p className="text-white text-sm font-medium truncate">{it.product.name}</p>
                        <p className="text-neutral-400 text-xs">
                          {formatBRL(discountedPrice(it.product))}
                        </p>
                        <div className="flex items-center gap-2 mt-1">
                          <button onClick={() => onQuantity(it.product.id, -1)} className="w-6 h-6 rounded border border-white/20 text-white text-xs hover:bg-white/10">−</button>
                          <span className="text-white text-sm w-6 text-center">{it.quantity}</span>
                          <button onClick={() => onQuantity(it.product.id, 1)} className="w-6 h-6 rounded border border-white/20 text-white text-xs hover:bg-white/10">+</button>
                        </div>
                      </div>
                      <button onClick={() => onRemove(it.product.id)} className="text-neutral-500 hover:text-red-400 p-1">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
                <div className="flex items-center justify-between border-t border-white/10 pt-4 mb-6">
                  <span className="text-neutral-400 text-sm">Total</span>
                  <span className="text-white font-bold text-xl">{formatBRL(total)}</span>
                </div>
                <button
                  onClick={() => setStep('data')}
                  className="w-full bg-white text-black font-semibold rounded-lg py-3 hover:bg-neutral-200 transition-colors"
                >
                  Continuar
                </button>
              </>
            )}
          </div>
        )}

        {step === 'data' && (
          <div className="p-6 space-y-4">
            <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Nome completo" className="w-full bg-white/5 border border-white/15 rounded-lg px-4 py-3 text-white text-sm placeholder-neutral-500 focus:outline-none focus:border-white/50" />
            <input value={email} onChange={(e) => setEmail(e.target.value)} type="email" placeholder="E-mail (receberá a chave)" className="w-full bg-white/5 border border-white/15 rounded-lg px-4 py-3 text-white text-sm placeholder-neutral-500 focus:outline-none focus:border-white/50" />
            <input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="WhatsApp / Telefone" className="w-full bg-white/5 border border-white/15 rounded-lg px-4 py-3 text-white text-sm placeholder-neutral-500 focus:outline-none focus:border-white/50" />
            <input value={document} onChange={(e) => setDocument(e.target.value)} placeholder="CPF (opcional)" className="w-full bg-white/5 border border-white/15 rounded-lg px-4 py-3 text-white text-sm placeholder-neutral-500 focus:outline-none focus:border-white/50" />

            <div className="grid grid-cols-2 gap-3">
              <button
                onClick={() => setMethod('pix')}
                className={`flex items-center justify-center gap-2 rounded-lg border px-4 py-3 text-sm font-medium transition-colors ${method === 'pix' ? 'bg-white text-black border-white' : 'border-white/20 text-neutral-300 hover:border-white/50'}`}
              >
                <QrCode className="w-4 h-4" /> Pix
              </button>
              <button
                onClick={() => setMethod('credit_card')}
                className={`flex items-center justify-center gap-2 rounded-lg border px-4 py-3 text-sm font-medium transition-colors ${method === 'credit_card' ? 'bg-white text-black border-white' : 'border-white/20 text-neutral-300 hover:border-white/50'}`}
              >
                <CreditCard className="w-4 h-4" /> Cartão
              </button>
            </div>

            {error && <p className="text-red-400 text-xs">{error}</p>}

            <div className="flex items-center gap-2 text-[11px] text-neutral-500">
              <Lock className="w-3 h-3" />
              Seus dados são usados apenas para emissão do pedido.
            </div>

            <button
              onClick={submit}
              disabled={saving}
              className="w-full bg-white text-black font-semibold rounded-lg py-3 hover:bg-neutral-200 disabled:opacity-50 transition-colors flex items-center justify-center gap-2"
            >
              {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
              {saving ? 'Criando pedido…' : `Confirmar · ${formatBRL(total)}`}
            </button>
            <button onClick={() => setStep('cart')} className="w-full text-neutral-400 hover:text-white text-sm py-1">
              Voltar ao carrinho
            </button>
          </div>
        )}

        {step === 'done' && (
          <div className="p-8 text-center">
            {method === 'pix' ? (
              <div className="w-16 h-16 mx-auto bg-white/10 border border-white/20 rounded-2xl flex items-center justify-center mb-4">
                <QrCode className="w-8 h-8 text-white" />
              </div>
            ) : (
              <div className="w-16 h-16 mx-auto bg-white/10 border border-white/20 rounded-2xl flex items-center justify-center mb-4">
                <CreditCard className="w-8 h-8 text-white" />
              </div>
            )}
            <h3 className="text-white font-bold text-xl mb-2">Pedido recebido!</h3>
            <p className="text-neutral-400 text-sm leading-relaxed mb-6">
              {method === 'pix'
                ? 'Assim que o Pix for confirmado, você receberá a chave do jogo no e-mail informado. Use o código do pedido para qualquer dúvida com o suporte.'
                : 'Após a aprovação do cartão, você receberá a chave do jogo no e-mail informado.'}
            </p>
            <button
              onClick={onClose}
              className="w-full bg-white text-black font-semibold rounded-lg py-3 hover:bg-neutral-200 transition-colors"
            >
              Voltar à loja
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
