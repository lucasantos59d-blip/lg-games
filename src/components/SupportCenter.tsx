import { useEffect, useState } from 'react';
import {
  ArrowLeft, CheckCircle2, Clock, Gamepad2, CreditCard, HelpCircle,
  KeyRound, LifeBuoy, Loader2, Send, Wrench, X,
} from 'lucide-react';
import type { SupportReply, SupportTicket, TicketCategory } from '../lib/types';
import { TICKET_CATEGORY_LABEL, TICKET_STATUS_LABEL } from '../lib/types';
import { addReply, createTicket, fetchRepliesByTicket, fetchTicketsByEmail } from '../lib/support';

const CATEGORY_ICON: Record<TicketCategory, typeof Wrench> = {
  tecnico: Wrench,
  pagamentos: CreditCard,
  conta: KeyRound,
  jogos: Gamepad2,
  outros: HelpCircle,
};

const STATUS_BADGE: Record<string, string> = {
  open: 'border-amber-500/40 text-amber-400',
  in_progress: 'border-sky-500/40 text-sky-400',
  resolved: 'border-emerald-500/40 text-emerald-400',
};

export default function SupportCenter({ onBack }: { onBack: () => void }) {
  const [tab, setTab] = useState<'new' | 'history'>('new');
  const [email, setEmail] = useState('');
  const [historyLoaded, setHistoryLoaded] = useState(false);
  const [tickets, setTickets] = useState<SupportTicket[]>([]);
  const [loadingHistory, setLoadingHistory] = useState(false);
  const [expanded, setExpanded] = useState<string | null>(null);

  async function loadHistory(targetEmail: string) {
    if (!/^\S+@\S+\.\S+$/.test(targetEmail)) return;
    setLoadingHistory(true);
    try {
      setTickets(await fetchTicketsByEmail(targetEmail.trim()));
      setHistoryLoaded(true);
    } catch (e) {
      setTickets([]);
      setHistoryLoaded(true);
    } finally {
      setLoadingHistory(false);
    }
  }

  return (
    <div className="min-h-screen bg-black text-white">
      <header className="border-b border-white/10 bg-black sticky top-0 z-30">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-white text-black rounded-lg flex items-center justify-center font-black text-xs tracking-tighter">LG</div>
            <span className="font-bold">Central de Suporte</span>
          </div>
          <button
            onClick={onBack}
            className="flex items-center gap-1.5 text-xs text-neutral-400 hover:text-white border border-white/15 rounded-lg px-3 py-2 transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Voltar à loja
          </button>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 sm:px-6 py-10">
        <div className="flex items-center gap-3 mb-8">
          <div className="w-12 h-12 rounded-2xl bg-white/10 border border-white/15 flex items-center justify-center">
            <LifeBuoy className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-2xl font-bold tracking-tight">Como podemos ajudar?</h1>
            <p className="text-neutral-400 text-sm">Atendimento de seg. a sáb., 9h às 20h.</p>
          </div>
        </div>

        <div className="flex gap-2 mb-8">
          <button
            onClick={() => setTab('new')}
            className={`text-sm font-medium rounded-lg px-4 py-2 transition-colors ${tab === 'new' ? 'bg-white text-black' : 'text-neutral-400 hover:text-white border border-white/15'}`}
          >
            Nova solicitação
          </button>
          <button
            onClick={() => setTab('history')}
            className={`text-sm font-medium rounded-lg px-4 py-2 transition-colors ${tab === 'history' ? 'bg-white text-black' : 'text-neutral-400 hover:text-white border border-white/15'}`}
          >
            Minhas solicitações
          </button>
        </div>

        {tab === 'new' && (
          <NewTicketForm
            onCreated={(t) => {
              setTab('history');
              setEmail(t.requester_email);
              loadHistory(t.requester_email);
            }}
          />
        )}

        {tab === 'history' && (
          <div>
            <div className="flex gap-2 mb-6">
              <input
                value={email}
                onChange={(e) => { setEmail(e.target.value); setHistoryLoaded(false); }}
                type="email"
                placeholder="Seu e-mail usado na solicitação"
                className="flex-1 bg-white/5 border border-white/15 rounded-lg px-4 py-3 text-sm placeholder-neutral-600 focus:outline-none focus:border-white/50"
              />
              <button
                onClick={() => loadHistory(email)}
                className="bg-white text-black font-semibold text-sm rounded-lg px-5 hover:bg-neutral-200 transition-colors"
              >
                Buscar
              </button>
            </div>

            {loadingHistory && (
              <div className="flex justify-center py-10">
                <Loader2 className="w-5 h-5 animate-spin text-neutral-500" />
              </div>
            )}

            {!loadingHistory && historyLoaded && tickets.length === 0 && (
              <p className="text-neutral-500 text-sm text-center py-10">
                Nenhuma solicitação encontrada para este e-mail.
              </p>
            )}

            <div className="space-y-3">
              {tickets.map((t) => (
                <div key={t.id} className="bg-neutral-900 border border-white/10 rounded-2xl overflow-hidden">
                  <button
                    onClick={() => setExpanded(expanded === t.id ? null : t.id)}
                    className="w-full px-5 py-4 flex items-center justify-between gap-4 text-left hover:bg-white/[0.03] transition-colors"
                  >
                    <div className="min-w-0">
                      <p className="font-semibold text-sm">{t.ticket_number} · {t.subject}</p>
                      <p className="text-xs text-neutral-400">{TICKET_CATEGORY_LABEL[t.category]}</p>
                    </div>
                    <span className={`text-xs rounded-full px-2.5 py-1 border shrink-0 ${STATUS_BADGE[t.status]}`}>
                      {TICKET_STATUS_LABEL[t.status]}
                    </span>
                  </button>
                  {expanded === t.id && (
                    <TicketThread
                      ticket={t}
                      userMode
                      requesterName={t.requester_name}
                      onReply={() => loadHistory(email)}
                    />
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

function NewTicketForm({ onCreated }: { onCreated: (t: SupportTicket) => void }) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [category, setCategory] = useState<TicketCategory>('tecnico');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [orderNumber, setOrderNumber] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (!name.trim() || !/^\S+@\S+\.\S+$/.test(email) || !subject.trim() || !message.trim()) {
      setError('Preencha todos os campos obrigatórios com dados válidos.');
      return;
    }
    setSaving(true);
    try {
      const t = await createTicket({
        name: name.trim(),
        email: email.trim(),
        category,
        subject: subject.trim(),
        message: message.trim(),
        orderNumber: orderNumber.trim(),
      });
      onCreated(t);
    } catch (err) {
      setError('Não foi possível enviar. Tente novamente.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={submit} className="bg-neutral-950 border border-white/10 rounded-2xl p-6 space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Seu nome *" className="bg-white/5 border border-white/15 rounded-lg px-4 py-3 text-sm placeholder-neutral-600 focus:outline-none focus:border-white/50" />
        <input value={email} onChange={(e) => setEmail(e.target.value)} type="email" placeholder="Seu e-mail *" className="bg-white/5 border border-white/15 rounded-lg px-4 py-3 text-sm placeholder-neutral-600 focus:outline-none focus:border-white/50" />
      </div>

      <div>
        <label className="text-xs text-neutral-400 block mb-2">Categoria *</label>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
          {(Object.keys(TICKET_CATEGORY_LABEL) as TicketCategory[]).map((cat) => {
            const Icon = CATEGORY_ICON[cat];
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`flex items-center gap-2 rounded-lg border px-3 py-2.5 text-xs font-medium transition-colors ${
                  category === cat
                    ? 'bg-white text-black border-white'
                    : 'border-white/15 text-neutral-300 hover:border-white/40'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                {TICKET_CATEGORY_LABEL[cat]}
              </button>
            );
          })}
        </div>
      </div>

      <input value={subject} onChange={(e) => setSubject(e.target.value)} placeholder="Assunto * (ex: Não recebi a chave do jogo)" className="w-full bg-white/5 border border-white/15 rounded-lg px-4 py-3 text-sm placeholder-neutral-600 focus:outline-none focus:border-white/50" />
      <textarea value={message} onChange={(e) => setMessage(e.target.value)} rows={5} placeholder="Descreva sua dúvida ou problema *" className="w-full bg-white/5 border border-white/15 rounded-lg px-4 py-3 text-sm placeholder-neutral-600 focus:outline-none focus:border-white/50 resize-none" />
      <input value={orderNumber} onChange={(e) => setOrderNumber(e.target.value)} placeholder="Número do pedido (opcional, ex: LG-ABC123)" className="w-full bg-white/5 border border-white/15 rounded-lg px-4 py-3 text-sm placeholder-neutral-600 focus:outline-none focus:border-white/50" />

      {error && (
        <div className="bg-red-950/40 border border-red-500/30 rounded-lg px-3 py-2">
          <p className="text-red-400 text-xs">{error}</p>
        </div>
      )}

      <button
        type="submit"
        disabled={saving}
        className="w-full bg-white text-black font-semibold rounded-lg py-3 hover:bg-neutral-200 disabled:opacity-50 transition-colors flex items-center justify-center gap-2"
      >
        {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
        {saving ? 'Enviando…' : 'Enviar solicitação'}
      </button>
    </form>
  );
}

interface ThreadProps {
  ticket: SupportTicket;
  userMode: boolean;
  requesterName: string;
  onReply?: () => void;
}

export function TicketThread({ ticket, userMode, requesterName, onReply }: ThreadProps) {
  const [replies, setReplies] = useState<SupportReply[]>([]);
  const [loading, setLoading] = useState(true);
  const [reply, setReply] = useState('');
  const [sending, setSending] = useState(false);

  async function load() {
    try {
      setReplies(await fetchRepliesByTicket(ticket.id));
    } catch (e) {
      setReplies([]);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ticket.id]);

  async function send() {
    if (!reply.trim()) return;
    setSending(true);
    try {
      await addReply(ticket.id, userMode ? 'user' : 'support', userMode ? requesterName : 'Equipe de Suporte', reply.trim());
      setReply('');
      await load();
      onReply?.();
    } catch (e) {
      window.alert('Não foi possível enviar a resposta.');
    } finally {
      setSending(false);
    }
  }

  return (
    <div className="border-t border-white/10 px-5 py-4 space-y-4">
      <div className="text-xs text-neutral-500">
        <p><span className="text-neutral-300">{ticket.requester_name}</span> · {ticket.requester_email}</p>
        {ticket.order_number && <p>Pedido: {ticket.order_number}</p>}
      </div>

      <div className="bg-white/5 rounded-xl p-3 text-sm text-neutral-200">
        {ticket.message}
      </div>

      {loading ? (
        <div className="flex justify-center py-3">
          <Loader2 className="w-4 h-4 animate-spin text-neutral-500" />
        </div>
      ) : (
        <div className="space-y-2">
          {replies.map((r) => (
            <div
              key={r.id}
              className={`rounded-xl p-3 text-sm max-w-[85%] ${
                r.author_role === 'support'
                  ? 'bg-white/10 border border-white/15 ml-auto text-right'
                  : 'bg-white/5'
              }`}
            >
              <p className="text-[10px] text-neutral-400 mb-1">
                {r.author_role === 'support' ? 'Equipe de Suporte' : r.author_name || 'Cliente'} · {new Date(r.created_at).toLocaleString('pt-BR')}
              </p>
              <p className="text-neutral-200">{r.message}</p>
            </div>
          ))}
          {replies.length === 0 && (
            <p className="text-xs text-neutral-500">Nenhuma resposta ainda.</p>
          )}
        </div>
      )}

      <div className="flex gap-2 pt-1">
        <input
          value={reply}
          onChange={(e) => setReply(e.target.value)}
          onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(); } }}
          placeholder={userMode ? 'Escrever mensagem…' : 'Responder ao cliente…'}
          className="flex-1 bg-white/5 border border-white/15 rounded-lg px-4 py-2.5 text-sm placeholder-neutral-600 focus:outline-none focus:border-white/50"
        />
        <button
          onClick={send}
          disabled={sending || !reply.trim()}
          className="bg-white text-black rounded-lg px-4 hover:bg-neutral-200 disabled:opacity-40 transition-colors"
        >
          {sending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
        </button>
      </div>

      <div className="flex items-center gap-2 text-[11px] text-neutral-500 pt-1">
        {ticket.status === 'open' && <Clock className="w-3 h-3" />}
        {ticket.status === 'in_progress' && <Loader2 className="w-3 h-3" />}
        {ticket.status === 'resolved' && <CheckCircle2 className="w-3 h-3" />}
        Status atual: {TICKET_STATUS_LABEL[ticket.status]}
      </div>
    </div>
  );
}
