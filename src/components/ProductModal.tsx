import { X } from 'lucide-react';
import type { Product } from '../lib/types';
import { PLATFORM_LABEL, discountedPrice, formatBRL } from '../lib/types';

interface Props {
  product: Product;
  onClose: () => void;
  onAdd: (p: Product) => void;
}

export default function ProductModal({ product, onClose, onAdd }: Props) {
  const final = discountedPrice(product);
  const hasDiscount = product.discount > 0;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="bg-neutral-950 border border-white/15 rounded-2xl max-w-2xl w-full overflow-hidden max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="relative">
          <img src={product.image_url} alt={product.name} className="w-full h-56 sm:h-64 object-cover" />
          <button
            onClick={onClose}
            className="absolute top-3 right-3 bg-black/70 border border-white/20 text-white rounded-lg p-2 hover:bg-black"
          >
            <X className="w-4 h-4" />
          </button>
          {hasDiscount && (
            <span className="absolute top-3 left-3 bg-white text-black text-xs font-bold rounded-md px-2 py-1">
              -{product.discount}% OFF
            </span>
          )}
        </div>

        <div className="p-6">
          <p className="text-xs text-neutral-400 uppercase tracking-wide mb-1">
            {PLATFORM_LABEL[product.platform]}
          </p>
          <h2 className="text-2xl font-bold text-white mb-2">{product.name}</h2>
          <p className="text-sm text-neutral-400 leading-relaxed mb-4">
            {product.description}
          </p>

          <div className="flex items-center gap-2 text-xs text-neutral-300 mb-4">
            <span className="border border-white/15 rounded-md px-2 py-1">{product.edition}</span>
            <span className="border border-white/15 rounded-md px-2 py-1">{product.license_type}</span>
            {product.stock === -1 && (
              <span className="border border-emerald-500/40 text-emerald-400 rounded-md px-2 py-1">Entrega imediata</span>
            )}
            {product.stock > 0 && (
              <span className="border border-amber-500/40 text-amber-400 rounded-md px-2 py-1">
                {product.stock} em estoque
              </span>
            )}
          </div>

          <div className="flex items-center justify-between border-t border-white/10 pt-4">
            <div className="flex items-baseline gap-2">
              {hasDiscount && (
                <span className="text-neutral-500 text-sm line-through">{formatBRL(product.price)}</span>
              )}
              <span className="text-white font-bold text-2xl">{formatBRL(final)}</span>
            </div>
            <button
              onClick={() => onAdd(product)}
              className="bg-white text-black font-semibold rounded-lg px-6 py-3 hover:bg-neutral-200 transition-colors"
            >
              Adicionar ao carrinho
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
