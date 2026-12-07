import { useState } from 'react';
import { Loader2, Pencil, Plus, Search, Trash2 } from 'lucide-react';
import type { Product } from '../../lib/types';
import { PLATFORM_LABEL, discountedPrice, formatBRL } from '../../lib/types';
import {
  adminCreateProduct, adminDeleteProduct, adminUpdateProduct, type ProductInput,
} from '../../lib/admin';

interface Props {
  products: Product[];
  reload: () => Promise<void>;
}

const emptyInput: ProductInput = {
  name: '',
  description: '',
  image_url: '',
  platform: 'pc',
  edition: 'Edição Padrão',
  price: 0,
  discount: 0,
  stock: -1,
  is_featured: false,
  is_best_seller: false,
  is_on_offer: false,
  is_active: true,
};

export default function ProductsSection({ products, reload }: Props) {
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<Product | null>(null);
  const [form, setForm] = useState<ProductInput>(emptyInput);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState('');

  const filtered = products.filter((p) =>
    p.name.toLowerCase().includes(search.toLowerCase()),
  );

  function openCreate() {
    setEditing(null);
    setForm(emptyInput);
    setError(null);
    setShowForm(true);
  }

  function openEdit(p: Product) {
    setEditing(p);
    setForm({
      name: p.name,
      description: p.description,
      image_url: p.image_url,
      platform: p.platform,
      edition: p.edition,
      price: p.price,
      discount: p.discount,
      stock: p.stock,
      is_featured: p.is_featured,
      is_best_seller: p.is_best_seller,
      is_on_offer: p.is_on_offer,
      is_active: p.is_active,
    });
    setError(null);
    setShowForm(true);
  }

  async function save() {
    setError(null);
    if (!form.name.trim() || form.price <= 0) {
      setError('Informe nome e preço válidos.');
      return;
    }
    setSaving(true);
    try {
      if (editing) {
        await adminUpdateProduct(editing.id, form);
      } else {
        await adminCreateProduct(form);
      }
      setShowForm(false);
      await reload();
    } catch (e) {
      setError('Erro ao salvar. Verifique os dados e tente novamente.');
    } finally {
      setSaving(false);
    }
  }

  async function remove(p: Product) {
    if (!window.confirm(`Excluir "${p.name}"? Essa ação não pode ser desfeita.`)) return;
    try {
      await adminDeleteProduct(p.id);
      await reload();
    } catch (e) {
      window.alert('Não foi possível excluir. Tente desativar o produto em vez de excluir.');
    }
  }

  async function toggleActive(p: Product) {
    await adminUpdateProduct(p.id, { is_active: !p.is_active });
    await reload();
  }

  return (
    <div>
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
        <h2 className="text-lg font-bold">Produtos ({products.length})</h2>
        <div className="flex items-center gap-2 w-full sm:w-auto">
          <div className="relative flex-1 sm:w-56">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-500" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar produto…"
              className="w-full bg-white/5 border border-white/15 rounded-lg pl-9 pr-3 py-2 text-sm placeholder-neutral-600 focus:outline-none focus:border-white/50"
            />
          </div>
          <button
            onClick={openCreate}
            className="flex items-center gap-1.5 bg-white text-black font-semibold text-sm rounded-lg px-4 py-2 hover:bg-neutral-200 transition-colors"
          >
            <Plus className="w-4 h-4" /> Novo jogo
          </button>
        </div>
      </div>

      {showForm && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-neutral-950 border border-white/15 rounded-2xl w-full max-w-lg p-6 max-h-[90vh] overflow-y-auto">
            <h3 className="font-bold text-lg mb-4">
              {editing ? 'Editar produto' : 'Novo produto'}
            </h3>
            <div className="space-y-3">
              <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Nome do jogo" className="w-full bg-white/5 border border-white/15 rounded-lg px-4 py-2.5 text-sm placeholder-neutral-600 focus:outline-none focus:border-white/50" />
              <textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="Descrição" rows={3} className="w-full bg-white/5 border border-white/15 rounded-lg px-4 py-2.5 text-sm placeholder-neutral-600 focus:outline-none focus:border-white/50 resize-none" />
              <input value={form.image_url} onChange={(e) => setForm({ ...form, image_url: e.target.value })} placeholder="URL da imagem" className="w-full bg-white/5 border border-white/15 rounded-lg px-4 py-2.5 text-sm placeholder-neutral-600 focus:outline-none focus:border-white/50" />
              <div className="grid grid-cols-2 gap-3">
                <select value={form.platform} onChange={(e) => setForm({ ...form, platform: e.target.value as ProductInput['platform'] })} className="bg-white/5 border border-white/15 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-white/50">
                  <option value="pc">PC</option>
                  <option value="ps5">PlayStation 5</option>
                  <option value="xbox">Xbox</option>
                </select>
                <input value={form.edition} onChange={(e) => setForm({ ...form, edition: e.target.value })} placeholder="Edição" className="bg-white/5 border border-white/15 rounded-lg px-4 py-2.5 text-sm placeholder-neutral-600 focus:outline-none focus:border-white/50" />
              </div>
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="text-[11px] text-neutral-500 block mb-1">Preço (R$)</label>
                  <input type="number" step="0.01" min="0" value={form.price || ''} onChange={(e) => setForm({ ...form, price: Number(e.target.value) })} className="w-full bg-white/5 border border-white/15 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:border-white/50" />
                </div>
                <div>
                  <label className="text-[11px] text-neutral-500 block mb-1">Desconto (%)</label>
                  <input type="number" min="0" max="90" value={form.discount} onChange={(e) => setForm({ ...form, discount: Number(e.target.value) })} className="w-full bg-white/5 border border-white/15 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:border-white/50" />
                </div>
                <div>
                  <label className="text-[11px] text-neutral-500 block mb-1">Estoque (-1 = ∞)</label>
                  <input type="number" min="-1" value={form.stock} onChange={(e) => setForm({ ...form, stock: Number(e.target.value) })} className="w-full bg-white/5 border border-white/15 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:border-white/50" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2 pt-1">
                {([
                  ['is_featured', 'Destaque (hero)'],
                  ['is_best_seller', 'Mais vendido'],
                  ['is_on_offer', 'Oferta especial'],
                  ['is_active', 'Ativo na loja'],
                ] as const).map(([key, label]) => (
                  <label key={key} className="flex items-center gap-2 text-sm text-neutral-300 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={form[key]}
                      onChange={(e) => setForm({ ...form, [key]: e.target.checked })}
                      className="w-4 h-4 accent-white"
                    />
                    {label}
                  </label>
                ))}
              </div>
              {error && <p className="text-red-400 text-xs">{error}</p>}
              <div className="flex gap-3 pt-2">
                <button onClick={save} disabled={saving} className="flex-1 bg-white text-black font-semibold rounded-lg py-2.5 hover:bg-neutral-200 disabled:opacity-50 transition-colors flex items-center justify-center gap-2">
                  {saving && <Loader2 className="w-4 h-4 animate-spin" />}
                  {saving ? 'Salvando…' : 'Salvar'}
                </button>
                <button onClick={() => setShowForm(false)} className="px-6 border border-white/20 rounded-lg text-sm hover:bg-white/5 transition-colors">
                  Cancelar
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="bg-neutral-900 border border-white/10 rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-white/5 text-neutral-400 text-xs">
              <tr>
                <th className="text-left px-4 py-3 font-medium">Jogo</th>
                <th className="text-left px-4 py-3 font-medium hidden md:table-cell">Plataforma</th>
                <th className="text-left px-4 py-3 font-medium">Preço</th>
                <th className="text-left px-4 py-3 font-medium hidden sm:table-cell">Estoque</th>
                <th className="text-left px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {filtered.map((p) => (
                <tr key={p.id} className="hover:bg-white/[0.03]">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <img src={p.image_url} alt="" className="w-10 h-10 rounded-lg object-cover shrink-0" />
                      <div className="min-w-0">
                        <p className="font-medium truncate max-w-[180px]">{p.name}</p>
                        <p className="text-xs text-neutral-500">{p.edition}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 hidden md:table-cell text-neutral-300">{PLATFORM_LABEL[p.platform]}</td>
                  <td className="px-4 py-3">
                    <span className="font-medium">{formatBRL(discountedPrice(p))}</span>
                    {p.discount > 0 && <span className="text-xs text-neutral-500 ml-1 line-through">{formatBRL(p.price)}</span>}
                  </td>
                  <td className="px-4 py-3 hidden sm:table-cell">
                    {p.stock === -1 ? <span className="text-neutral-500">Ilimitado</span> : `${p.stock} un.`}
                  </td>
                  <td className="px-4 py-3">
                    <button
                      onClick={() => toggleActive(p)}
                      className={`text-xs rounded-full px-2.5 py-1 border transition-colors ${
                        p.is_active
                          ? 'border-emerald-500/40 text-emerald-400 hover:bg-emerald-500/10'
                          : 'border-neutral-700 text-neutral-500 hover:bg-white/5'
                      }`}
                    >
                      {p.is_active ? 'Ativo' : 'Inativo'}
                    </button>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center justify-end gap-1">
                      <button onClick={() => openEdit(p)} className="p-2 text-neutral-400 hover:text-white rounded-lg hover:bg-white/5" title="Editar">
                        <Pencil className="w-4 h-4" />
                      </button>
                      <button onClick={() => remove(p)} className="p-2 text-neutral-400 hover:text-red-400 rounded-lg hover:bg-white/5" title="Excluir">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-4 py-10 text-center text-neutral-500">
                    Nenhum produto encontrado.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
