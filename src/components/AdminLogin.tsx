import { useState } from 'react';
import { Loader2, Lock } from 'lucide-react';
import { useAuth } from '../lib/auth';

interface Props {
  onSuccess: () => void;
  onCancel: () => void;
}

export default function AdminLogin({ onSuccess, onCancel }: Props) {
  const { signIn } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    const { error: err } = await signIn(email.trim(), password);
    setLoading(false);
    if (err) {
      setError(err);
    } else {
      onSuccess();
    }
  }

  return (
    <div className="min-h-screen bg-black flex items-center justify-center p-4">
      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          <div className="w-14 h-14 bg-white text-black rounded-2xl flex items-center justify-center font-black text-lg tracking-tighter mx-auto mb-4">
            LG
          </div>
          <h1 className="text-white text-xl font-bold">Painel administrativo</h1>
          <p className="text-neutral-500 text-sm mt-1">Acesso restrito à equipe LG GAMES</p>
        </div>

        <form onSubmit={handleSubmit} className="bg-neutral-950 border border-white/10 rounded-2xl p-6 space-y-4">
          <div>
            <label className="text-xs text-neutral-400 block mb-1.5">E-mail</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full bg-white/5 border border-white/15 rounded-lg px-4 py-3 text-white text-sm placeholder-neutral-600 focus:outline-none focus:border-white/50"
              placeholder="admin@lggames.com.br"
              required
            />
          </div>
          <div>
            <label className="text-xs text-neutral-400 block mb-1.5">Senha</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full bg-white/5 border border-white/15 rounded-lg px-4 py-3 text-white text-sm placeholder-neutral-600 focus:outline-none focus:border-white/50"
              placeholder="••••••••"
              required
            />
          </div>

          {error && (
            <div className="bg-red-950/40 border border-red-500/30 rounded-lg px-3 py-2">
              <p className="text-red-400 text-xs">{error}</p>
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-white text-black font-semibold rounded-lg py-3 hover:bg-neutral-200 disabled:opacity-50 transition-colors flex items-center justify-center gap-2"
          >
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Lock className="w-4 h-4" />}
            {loading ? 'Entrando…' : 'Entrar'}
          </button>

          <button
            type="button"
            onClick={onCancel}
            className="w-full text-neutral-500 hover:text-white text-sm py-1 transition-colors"
          >
            Voltar à loja
          </button>
        </form>
      </div>
    </div>
  );
}
