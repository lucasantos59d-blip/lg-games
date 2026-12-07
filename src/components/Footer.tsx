import { MessageCircle, ShieldCheck } from 'lucide-react';

interface Props {
  onAdminClick: () => void;
}

export default function Footer({ onAdminClick }: Props) {
  return (
    <footer id="sobre" className="border-t border-white/10 bg-black">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <p className="text-neutral-400 text-sm leading-relaxed max-w-xl mb-10">
          Loja virtual especializada em jogos digitais para PlayStation, Xbox e
          PC, com entrega por e-mail após a confirmação do pagamento.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-8 mb-10">
          <div>
            <h4 className="text-white text-sm font-semibold mb-3">A loja</h4>
            <ul className="space-y-2 text-sm text-neutral-400">
              <li><a href="#mais-vendidos" className="hover:text-white transition-colors">Mais vendidos</a></li>
              <li><a href="#ofertas" className="hover:text-white transition-colors">Ofertas especiais</a></li>
            </ul>
          </div>
          <div>
            <h4 className="text-white text-sm font-semibold mb-3">Atendimento</h4>
            <ul className="space-y-2 text-sm text-neutral-400">
              <li className="flex items-center gap-2">
                <MessageCircle className="w-3.5 h-3.5" />
                WhatsApp · seg. a sáb., 9h às 20h
              </li>
              <li>Entrega digital por e-mail</li>
            </ul>
          </div>
          <div>
            <h4 className="text-white text-sm font-semibold mb-3">Formas de pagamento</h4>
            <ul className="space-y-2 text-sm text-neutral-400">
              <li>Pix com confirmação rápida</li>
              <li>Cartão de crédito</li>
            </ul>
          </div>
        </div>

        <div className="border-t border-white/10 pt-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 bg-white text-black rounded-md flex items-center justify-center font-black text-[10px] tracking-tighter">
              LG
            </div>
            <span className="text-neutral-500 text-xs">© {new Date().getFullYear()} LG GAMES</span>
          </div>
          <button
            onClick={onAdminClick}
            className="flex items-center gap-1.5 text-xs text-neutral-600 hover:text-neutral-300 transition-colors"
          >
            <ShieldCheck className="w-3.5 h-3.5" />
            Painel administrativo
          </button>
        </div>
      </div>
    </footer>
  );
}
