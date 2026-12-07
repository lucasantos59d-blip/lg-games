import { Eye, ShoppingCart } from 'lucide-react';
import type { Product } from '../lib/types';
import { PLATFORM_LABEL, discountedPrice, formatBRL } from '../lib/types';

interface Props {
  product: Product;
  onAdd: (p: Product) => void;
  onView: (p: Product) => void;
  soldOut?: boolean;
}

export default function ProductCard({ product, onAdd, onView, soldOut }: Props) {
  const final = discountedPrice(product);
  const hasDiscount = product.discount > 0;

  return (
    <div className="group bg-neutral-950 border border-white/10 rounded-2xl overflow-hidden hover:border-white/30 hover:-translate-y-1 transition-all duration-300 flex flex-col">
      <div className="relative aspect-[3/4] overflow-hidden bg-neutral-900">
        <img
          src={product.image_url}
          alt={product.name}
          loading="lazy"
          className={`w-full h-full object-cover transition-transform duration-500 group-hover:scale-105 ${soldOut ? 'grayscale opacity-50' : ''}`}
        />
        {hasDiscount && (
          <span className="absolute top-3 left-3 bg-white text-black text-xs font-bold rounded-md px-2 py-1">
            -{product.discount}%
          </span>
        )}
        <span className="absolute top-3 right-3 bg-black/70 backdrop-blur-sm border border-white/15 text-[10px] text-neutral-300 rounded-md px-2 py-1 uppercase tracking-wide">
          {PLATFORM_LABEL[product.platform]}
        </span>
        {soldOut && (
          <span className="absolute inset-x-0 bottom-0 bg-black/80 text-center text-xs font-semibold text-white py-2">
            Esgotado
          </span>
        )}
        <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
          <button
            onClick={() => onView(product)}
            className="bg-white/15 backdrop-blur-sm border border-white/30 text-white text-xs font-medium rounded-lg px-3 py-2 hover:bg-white/25 transition-colors"
          >
            <Eye className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div className="p-4 flex flex-col flex-1">
        <h3 className="text-white font-semibold text-sm leading-snug line-clamp-2 mb-1">
          {product.name}
        </h3>
        <p className="text-[11px] text-neutral-500 mb-3">{product.edition} · {product.license_type}</p>

        <div className="mt-auto">
          <div className="flex items-baseline gap-2 flex-wrap">
            {hasDiscount && (
              <span className="text-neutral-500 text-xs line-through">
                {formatBRL(product.price)}
              </span>
            )}
            <span className="text-white font-bold text-lg">
              {formatBRL(final)}
            </span>
          </div>
          <button
            onClick={() => onAdd(product)}
            disabled={soldOut}
            className="mt-3 w-full inline-flex items-center justify-center gap-2 bg-white text-black text-sm font-semibold rounded-lg py-2.5 hover:bg-neutral-200 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
          >
            <ShoppingCart className="w-4 h-4" />
            {soldOut ? 'Indisponível' : 'Adicionar'}
          </button>
        </div>
      </div>
    </div>
  );
}
