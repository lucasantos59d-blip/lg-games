import { useEffect, useState } from 'react';
import {
  ArrowLeft, CheckCircle2, Clock, Loader2, Lock, LogIn, LogOut,
  Search, ShieldCheck,
} from 'lucide-react';
import type { SupportTicket, TicketStatus } from '../lib/types';
import { TICKET_STATUS_LABEL } from '../lib/types';
import { supabase } from '../lib/supabase';
import { supportListAllTickets, supportUpdateTicketStatus } from '../lib/support';
import { TicketThread } from './SupportCenter';

const STATUS_BADGE: Record<TicketStatus, string> = {
  open: 'border-amber-500/40 text-amber-400',
  in_progress: 'border-sky-500/40 text-sky-400',
  resolved: 'border-emerald-500/40 text-emerald-400',
};

export default function SupportPanel({ onBack }: { onBack: () => void }) {
  const [session, setSession] = useState<boolean | null>(null);
  const [isAgent, setIsAgent] = useState(false);
  const [loginError, setLoginError] = useState<string | null>(null);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loggingIn, setLoggingIn] = useState(false);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setSession(!!data.session);
      if (data.session) checkAgent(data.session.user.id);
      else setSession(false);
    });

    const { data: sub } = supabase.auth.onAuthStateChange((_e, s) => {
      setSession(!!s);
      if (s) checkAgent(s.user.id);
      else setIsAgent(false);
    });

    return () => sub.subscription.unsubscribe();
  }, []);

  async function checkAgent(userId: string) {
    // Busca o papel do usuário via RPC leve: tentamos listar tickets;
    // se o usuário não for da equipe, a policy bloqueia chamados alheios.
    const { data: userData } = await supabase.auth.getUser();
    //Consulta direta ao papel via função is_support_agent exposta a authenticated
    try {
      const { data: agentFlag, error } = await supabase.rpc('is_support_agent');
      if (error) throw error;
      setIsAgent(agentFlag === true);
      if (agentFlag !== true) {
        await supabase.auth.signOut();
      }
    } catch (e) {
      setIsAgent(false);
      await supabase.auth.signOut();
    }
  }

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setLoginError(null);
    setLoggingIn(true);
    const { data, error: err } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });
    setLoggingIn(false);
    if (err) {
      setLoginError('E-mail ou senha incorretos.');
      return;
    }
    // Verifica se é da equipe
    const { data: agentFlag, error: rpcErr } = await supabase.rpc('is_support_agent');
    if (rpcErr || agentFlag !== true) {
      await supabase.auth.signOut();
      setLoginError('Esta conta não tem permissão de suporte.');
      return;
    }
    setIsAgent(true);
  }

  async function signOut() {
    await supabase.auth.signOut();
    setIsAgent(false);
  }

  if (session === null || (session && isAgent === null)) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <Loader2 className="w-6 h-6 animate-spin text-neutral-500" />
      </div>
    );
  }

  if (!session || !isAgent) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center p-4">
        <div className="w-full max-w-sm">
          <div className="text-center mb-8">
            <div className="w-14 h-14 bg-white text-black rounded-2xl flex items-center justify-center mx-auto mb-4">
              <ShieldCheck className="w-7 h-7" />
            </div>
            <h1 className="text-white text-xl font-bold">Painel de Suporte</h1>
            <p className="text-neutral-500 text-sm mt-1">Acesso exclusivo da equipe LG GAMES</p>
          </div>

          <form onSubmit={handleLogin} className="bg-neutral-950 border border-white/10 rounded-2xl p-6 space-y-4">
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="E-mail da equipe"
              required
              className="w-full bg-white/5 border border-white/15 rounded-lg px-4 py-3 text-white text-sm placeholder-neutral-600 focus:outline-none focus:border-white/50"
            />
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Senha"
              required
              className="w-full bg-white/5 border border-white/15 rounded-lg px-4 py-3 text-white text-sm placeholder-neutral-600 focus:outline-none focus:border-white/50"
            />

            {loginError && (
              <div className="bg-red-950/40 border border-red-500/30 rounded-lg px-3 py-2">
                <p className="text-red-400 text-xs">{loginError}</p>
              </div>
            )}

            <button
              type="submit"
              disabled={loggingIn}
              className="w-full bg-white text-black font-semibold rounded-lg py-3 hover:bg-neutral-200 disabled:opacity-50 transition-colors flex items-center justify-center gap-2"
            >
              {loggingIn ? <Loader2 className="w-4 h-4 animate-spin" /> : <LogIn className="w-4 h-4" />}
              {loggingIn ? 'Entrando…' : 'Entrar'}
            </button>

            <button
              type="button"
              onClick={onBack}
              className="w-full text-neutral-500 hover:text-white text-sm py-1 transition-colors"
            >
              Voltar à loja
            </button>
          </form>
        </div>
      </div>
    );
  }

  return <AgentBoard onBack={onBack} onSignOut={signOut} />;
}

function AgentBoard({ onBack, onSignOut }: { onBack: () => void; onSignOut: () => void }) {
  const [tickets, setTickets] = useState<SupportTicket[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<TicketStatus | 'all'>('all');
  const [search, setSearch] = useState('');
  const [expanded, setExpanded] = useState<string | null>(null);

  async function load() {
    setLoading(true);
    try {
      setTickets(await supportListAllTickets());
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function setStatus(t: SupportTicket, status: TicketStatus) {
    await supportUpdateTicketStatus(t.id, status);
    await load();
  }

  const filtered = tickets
    .filter((t) => (filter === 'all' ? true : t.status === filter))
    .filter((t) =>
      search.trim() === ''
        ? true
        : t.ticket_number.toLowerCase().includes(search.toLowerCase()) ||
          t.requester_email.toLowerCase().includes(search.toLowerCase()) ||
          t.subject.toLowerCase().includes(search.toLowerCase()),
    );

  const pending = tickets.filter((t) => t.status !== 'resolved').length;
  const resolved = tickets.filter((t) => t.status === 'resolved').length;

  return (
    <div className="min-h-screen bg-neutral-950 text-white">
      <header className="border-b border-white/10 bg-black sticky top-0 z-30">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-white text-black rounded-lg flex items-center justify-center font-black text-xs tracking-tighter">LG</div>
            <span className="font-bold hidden sm:inline">Painel de Suporte</span>
          </div>
          <div className="flex items-center gap-2">
            <button onClick={onBack} className="flex items-center gap-1.5 text-xs text-neutral-400 hover:text-white border border-white/15 rounded-lg px-3 py-2 transition-colors">
              <ArrowLeft className="w-3.5 h-3.5" /> Ver loja
            </button>
            <button onClick={onSignOut} className="flex items-center gap-1.5 text-xs text-neutral-400 hover:text-white border border-white/15 rounded-lg px-3 py-2 transition-colors">
              <LogOut className="w-3.5 h-3.5" /> Sair
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 sm:px-6 py-8">
        <div className="grid grid-cols-3 gap-4 mb-8">
          <div className="bg-neutral-900 border border-white/10 rounded-2xl p-5">
            <p className="text-2xl font-bold">{tickets.length}</p>
            <p className="text-xs text-neutral-500 mt-1">Total de chamados</p>
          </div>
          <div className="bg-neutral-900 border border-white/10 rounded-2xl p-5">
            <p className="text-2xl font-bold text-amber-400">{pending}</p>
            <p className="text-xs text-neutral-500 mt-1">Pendentes</p>
          </div>
          <div className="bg-neutral-900 border border-white/10 rounded-2xl p-5">
            <p className="text-2xl font-bold text-emerald-400">{resolved}</p>
            <p className="text-xs text-neutral-500 mt-1">Resolvidos</p>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 mb-6">
          <div className="flex gap-2 overflow-x-auto">
            {(['all', 'open', 'in_progress', 'resolved'] as const).map((f) => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                className={`text-xs rounded-lg px-3 py-1.5 border transition-colors whitespace-nowrap ${
                  filter === f ? 'bg-white text-black border-white' : 'border-white/15 text-neutral-400 hover:text-white'
                }`}
              >
                {f === 'all' ? 'Todos' : TICKET_STATUS_LABEL[f]}
              </button>
            ))}
          </div>
          <div className="relative sm:w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-500" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar por número, e-mail, assunto…"
              className="w-full bg-white/5 border border-white/15 rounded-lg pl-9 pr-3 py-2 text-sm placeholder-neutral-600 focus:outline-none focus:border-white/50"
            />
          </div>
        </div>

        {loading ? (
          <div className="flex justify-center py-20">
            <Loader2 className="w-6 h-6 animate-spin text-neutral-500" />
          </div>
        ) : filtered.length === 0 ? (
          <div className="bg-neutral-900 border border-white/10 rounded-2xl p-10 text-center text-neutral-500 text-sm">
            Nenhum chamado encontrado.
          </div>
        ) : (
          <div className="space-y-3">
            {filtered.map((t) => (
              <div key={t.id} className="bg-neutral-900 border border-white/10 rounded-2xl overflow-hidden">
                <button
                  onClick={() => setExpanded(expanded === t.id ? null : t.id)}
                  className="w-full px-5 py-4 flex items-center justify-between gap-4 text-left hover:bg-white/[0.03] transition-colors"
                >
                  <div className="min-w-0">
                    <p className="font-semibold text-sm">{t.ticket_number} · {t.subject}</p>
                    <p className="text-xs text-neutral-400 truncate">
                      {t.requester_name} · {t.requester_email}
                    </p>
                  </div>
                  <span className={`text-xs rounded-full px-2.5 py-1 border shrink-0 ${STATUS_BADGE[t.status]}`}>
                    {TICKET_STATUS_LABEL[t.status]}
                  </span>
                </button>

                {expanded === t.id && (
                  <div className="px-5 pb-4">
                    <TicketThread ticket={t} userMode={false} requesterName={t.requester_name} onReply={load} />
                    <div className="flex flex-wrap gap-2 pt-3 border-t border-white/10 mt-3">
                      {t.status !== 'in_progress' && (
                        <button
                          onClick={() => setStatus(t, 'in_progress')}
                          className="text-xs font-medium rounded-lg px-3 py-2 border border-sky-500/40 text-sky-400 hover:bg-white/5 transition-colors"
                        >
                          Marcar em andamento
                        </button>
                      )}
                      {t.status !== 'resolved' && (
                        <button
                          onClick={() => setStatus(t, 'resolved')}
                          className="text-xs font-medium rounded-lg px-3 py-2 border border-emerald-500/40 text-emerald-400 hover:bg-white/5 transition-colors"
                        >
                          Marcar resolvido
                        </button>
                      )}
                      {t.status !== 'open' && (
                        <button
                          onClick={() => setStatus(t, 'open')}
                          className="text-xs font-medium rounded-lg px-3 py-2 border border-amber-500/40 text-amber-400 hover:bg-white/5 transition-colors"
                        >
                          Reabrir chamado
                        </button>
                      )}
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
