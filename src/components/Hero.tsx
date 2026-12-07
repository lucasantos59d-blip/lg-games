import { ArrowRight, Info, Mail, MessageCircle, ShieldCheck, Zap } from 'lucide-react';

interface Props {
  heroName: string;
  heroImage: string;
}

export default function Hero({ heroName, heroImage }: Props) {
  return (
    <section className="relative min-h-[85vh] flex items-end overflow-hidden" id="top">
      <div className="absolute inset-0">
        <img
          src={heroImage}
          alt=""
          className="w-full h-full object-cover"
          loading="eager"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black via-black/60 to-black/30" />
        <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-transparent to-transparent" />
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full pb-16 sm:pb-24 pt-32">
        <div className="max-w-2xl">
          <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-sm border border-white/20 rounded-full px-4 py-1.5 text-xs text-white mb-6">
            <Zap className="w-3.5 h-3.5" />
            Em destaque · {heroName}
          </div>

          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-white leading-[1.1] tracking-tight mb-5">
            Os melhores jogos,
            <br />
            <span className="text-neutral-400">pelos melhores preços.</span>
          </h1>

          <p className="text-neutral-300 text-base sm:text-lg leading-relaxed mb-8 max-w-xl">
            Jogos digitais para PlayStation, Xbox e PC com informações claras de
            plataforma, versão e licença.
          </p>

          <div className="flex flex-wrap gap-3">
            <a
              href="#mais-vendidos"
              className="inline-flex items-center gap-2 bg-white text-black font-semibold rounded-lg px-6 py-3 hover:bg-neutral-200 transition-colors"
            >
              Ver ofertas <ArrowRight className="w-4 h-4" />
            </a>
            <a
              href="#sobre"
              className="inline-flex items-center gap-2 border border-white/25 text-white font-medium rounded-lg px-6 py-3 hover:bg-white/10 transition-colors"
            >
              <Info className="w-4 h-4" /> Como funciona
            </a>
          </div>
        </div>
      </div>

      <div className="absolute bottom-0 inset-x-0 z-10 border-t border-white/10 bg-black/40 backdrop-blur-sm hidden sm:block">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 sm:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x divide-white/10">
          {[
            { icon: Mail, title: 'Entrega por e-mail', sub: 'Após confirmação do pagamento' },
            { icon: Zap, title: 'Pix com confirmação rápida', sub: 'Ou cartão de crédito' },
            { icon: MessageCircle, title: 'Suporte via WhatsApp', sub: 'Seg. a sáb., 9h às 20h' },
          ].map((f) => (
            <div key={f.title} className="flex items-center gap-3 px-0 sm:px-6 py-4 first:pl-0 last:pr-0">
              <f.icon className="w-5 h-5 text-white shrink-0" />
              <div>
                <p className="text-sm font-medium text-white leading-tight">{f.title}</p>
                <p className="text-xs text-neutral-400 leading-tight mt-0.5">{f.sub}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
