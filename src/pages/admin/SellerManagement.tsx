import { useState, useEffect } from 'react';
import { Users, Plus, Search, Edit2, UserX, UserCheck } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import type { Seller } from '../../lib/promet';

export default function SellerManagement() {
  const [sellers, setSellers] = useState<Seller[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editingSeller, setEditingSeller] = useState<Seller | null>(null);

  const [formData, setFormData] = useState({
    name: '',
    store_id: '',
    phone: '',
    code: '',
    email: '',
    password: ''
  });

  useEffect(() => {
    loadSellers();
  }, []);

  async function loadSellers() {
    try {
      const { data, error } = await supabase
        .from('sellers')
        .select('*')
        .order('name');

      if (error) throw error;
      setSellers(data || []);
    } catch (error) {
      console.error('Error loading sellers:', error);
    } finally {
      setLoading(false);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);

    try {
      if (editingSeller) {
        const { error } = await supabase
          .from('sellers')
          .update({
            name: formData.name,
            store_id: formData.store_id,
            phone: formData.phone,
            code: formData.code
          })
          .eq('id', editingSeller.id);

        if (error) throw error;
      } else {
        const { data: authData, error: authError } = await supabase.auth.signUp({
          email: formData.email,
          password: formData.password,
          options: {
            data: {
              name: formData.name
            }
          }
        });

        if (authError) throw authError;

        if (authData.user) {
          const { data: seller, error: sellerError } = await supabase
            .from('sellers')
            .insert({
              name: formData.name,
              store_id: formData.store_id,
              phone: formData.phone,
              code: formData.code
            })
            .select()
            .single();

          if (sellerError) throw sellerError;

          const { error: profileError } = await supabase
            .from('user_profiles')
            .insert({
              id: authData.user.id,
              user_type: 'seller',
              seller_id: seller.id,
              must_change_password: true
            });

          if (profileError) throw profileError;
        }
      }

      setShowForm(false);
      setEditingSeller(null);
      setFormData({ name: '', store_id: '', phone: '', code: '', email: '', password: '' });
      loadSellers();
    } catch (error: any) {
      alert('Erro: ' + error.message);
    } finally {
      setLoading(false);
    }
  }

  async function toggleActive(seller: Seller) {
    try {
      const { error } = await supabase
        .from('sellers')
        .update({ active: !seller.active })
        .eq('id', seller.id);

      if (error) throw error;
      loadSellers();
    } catch (error) {
      console.error('Error toggling seller:', error);
    }
  }

  function startEdit(seller: Seller) {
    setEditingSeller(seller);
    setFormData({
      name: seller.name,
      store_id: seller.store_id || '',
      phone: seller.phone || '',
      code: seller.code || '',
      email: '',
      password: ''
    });
    setShowForm(true);
  }

  const filteredSellers = sellers.filter(s =>
    s.name.toLowerCase().includes(search.toLowerCase()) ||
    s.code?.toLowerCase().includes(search.toLowerCase())
  );

  if (loading && sellers.length === 0) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-cyan-600 mx-auto mb-4"></div>
          <p className="text-slate-600">Carregando vendedores...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto p-6">
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center gap-3">
          <Users className="w-8 h-8 text-cyan-600" />
          <h1 className="text-3xl font-bold text-slate-900">Gerenciar Vendedores</h1>
        </div>
        <button
          onClick={() => {
            setEditingSeller(null);
            setFormData({ name: '', store_id: '', phone: '', code: '', email: '', password: '' });
            setShowForm(true);
          }}
          className="flex items-center gap-2 px-4 py-2 bg-cyan-600 text-white rounded-lg hover:bg-cyan-700 transition-colors"
        >
          <Plus className="w-5 h-5" />
          Novo Vendedor
        </button>
      </div>

      {showForm && (
        <div className="bg-white rounded-xl shadow-lg p-6 mb-6">
          <h2 className="text-xl font-bold text-slate-900 mb-4">
            {editingSeller ? 'Editar Vendedor' : 'Novo Vendedor'}
          </h2>
          <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Nome *</label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-cyan-500"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Código</label>
              <input
                type="text"
                value={formData.code}
                onChange={(e) => setFormData({ ...formData, code: e.target.value })}
                className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-cyan-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Loja</label>
              <input
                type="text"
                value={formData.store_id}
                onChange={(e) => setFormData({ ...formData, store_id: e.target.value })}
                className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-cyan-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Celular</label>
              <input
                type="tel"
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-cyan-500"
              />
            </div>

            {!editingSeller && (
              <>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">E-mail *</label>
                  <input
                    type="email"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-cyan-500"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">Senha Inicial *</label>
                  <input
                    type="password"
                    value={formData.password}
                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                    className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-cyan-500"
                    required
                    minLength={6}
                  />
                </div>
              </>
            )}

            <div className="md:col-span-2 flex gap-3">
              <button
                type="submit"
                disabled={loading}
                className="px-6 py-2 bg-cyan-600 text-white rounded-lg hover:bg-cyan-700 transition-colors disabled:opacity-50"
              >
                {loading ? 'Salvando...' : 'Salvar'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowForm(false);
                  setEditingSeller(null);
                }}
                className="px-6 py-2 bg-slate-200 text-slate-700 rounded-lg hover:bg-slate-300 transition-colors"
              >
                Cancelar
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="bg-white rounded-xl shadow-lg p-6">
        <div className="mb-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar por nome ou código..."
              className="w-full pl-10 pr-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-cyan-500"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-slate-200">
                <th className="text-left py-3 px-4 text-sm font-semibold text-slate-700">Nome</th>
                <th className="text-left py-3 px-4 text-sm font-semibold text-slate-700">Código</th>
                <th className="text-left py-3 px-4 text-sm font-semibold text-slate-700">Loja</th>
                <th className="text-left py-3 px-4 text-sm font-semibold text-slate-700">Celular</th>
                <th className="text-left py-3 px-4 text-sm font-semibold text-slate-700">Status</th>
                <th className="text-right py-3 px-4 text-sm font-semibold text-slate-700">Ações</th>
              </tr>
            </thead>
            <tbody>
              {filteredSellers.map((seller) => (
                <tr key={seller.id} className="border-b border-slate-100 hover:bg-slate-50">
                  <td className="py-3 px-4 text-sm text-slate-900">{seller.name}</td>
                  <td className="py-3 px-4 text-sm text-slate-600">{seller.code || '-'}</td>
                  <td className="py-3 px-4 text-sm text-slate-600">{seller.store_id || '-'}</td>
                  <td className="py-3 px-4 text-sm text-slate-600">{seller.phone || '-'}</td>
                  <td className="py-3 px-4">
                    <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                      seller.active ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                    }`}>
                      {seller.active ? 'Ativo' : 'Inativo'}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <button
                        onClick={() => startEdit(seller)}
                        className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                        title="Editar"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => toggleActive(seller)}
                        className={`p-2 rounded-lg transition-colors ${
                          seller.active
                            ? 'text-red-600 hover:bg-red-50'
                            : 'text-green-600 hover:bg-green-50'
                        }`}
                        title={seller.active ? 'Desativar' : 'Ativar'}
                      >
                        {seller.active ? <UserX className="w-4 h-4" /> : <UserCheck className="w-4 h-4" />}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {filteredSellers.length === 0 && (
            <div className="text-center py-12">
              <Users className="w-12 h-12 text-slate-300 mx-auto mb-4" />
              <p className="text-slate-600">Nenhum vendedor encontrado</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
