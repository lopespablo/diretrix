import { useState, useEffect } from 'react';
import { Star, Plus, Search, Phone, Cake, Trash2, Edit2, MessageCircle, Sparkles, X, AlertCircle } from 'lucide-react';
import { storage, VIPClient } from '../lib/storage';

interface VIPClientsNewProps {
  vendedorId: string;
}

export default function VIPClientsNew({ vendedorId }: VIPClientsNewProps) {
  const [clients, setClients] = useState<VIPClient[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editingClient, setEditingClient] = useState<VIPClient | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [formData, setFormData] = useState({
    nome: '',
    telefone: '',
    data_aniversario: '',
    preferencias: '',
    observacoes: '',
  });

  useEffect(() => {
    loadClients();
  }, [vendedorId]);

  const loadClients = async () => {
    try {
      setLoading(true);
      console.log('🔍 VIP LOCAL - Carregando para vendedor:', vendedorId);
      await storage.init();
      const data = await storage.getAllVIPs(vendedorId);
      console.log('✅ VIP LOCAL - Carregados:', data.length, 'clientes');
      setClients(data);
    } catch (err) {
      console.error('❌ VIP LOCAL - Erro ao carregar:', err);
      setError('Erro ao carregar clientes VIP');
    } finally {
      setLoading(false);
    }
  };

  const formatPhoneInput = (value: string): string => {
    const numbers = value.replace(/\D/g, '');
    if (numbers.length <= 2) return numbers;
    if (numbers.length <= 7) return `(${numbers.slice(0, 2)}) ${numbers.slice(2)}`;
    if (numbers.length <= 11) {
      return `(${numbers.slice(0, 2)}) ${numbers.slice(2, 7)}-${numbers.slice(7)}`;
    }
    return `(${numbers.slice(0, 2)}) ${numbers.slice(2, 7)}-${numbers.slice(7, 11)}`;
  };

  const checkDuplicate = async (phone: string, excludeId?: string): Promise<boolean> => {
    const cleanPhone = phone.replace(/\D/g, '');
    const allVIPs = await storage.getAllVIPs(vendedorId);

    return allVIPs.some(vip => {
      if (vip.id === excludeId) return false;
      const vipPhone = vip.telefone.replace(/\D/g, '');
      return vipPhone === cleanPhone;
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!formData.nome.trim() || !formData.telefone) {
      setError('Nome e telefone são obrigatórios');
      return;
    }

    try {
      setSaving(true);

      const isDuplicate = await checkDuplicate(formData.telefone, editingClient?.id);
      if (isDuplicate) {
        const confirmAdd = confirm(
          'Já existe um cliente VIP com este telefone. Deseja adicionar mesmo assim?'
        );
        if (!confirmAdd) {
          setSaving(false);
          return;
        }
      }

      if (editingClient) {
        console.log('✏️ VIP LOCAL - Atualizando cliente:', editingClient.id);
        await storage.updateVIP(editingClient.id, {
          nome: formData.nome.trim(),
          telefone: formData.telefone,
          data_aniversario: formData.data_aniversario || undefined,
          preferencias: formData.preferencias.trim(),
          observacoes: formData.observacoes.trim(),
        });
        console.log('✅ VIP LOCAL - Cliente atualizado');
      } else {
        console.log('💾 VIP LOCAL - Salvando novo cliente para vendedor:', vendedorId);
        await storage.addVIP({
          vendedor_id: vendedorId,
          nome: formData.nome.trim(),
          telefone: formData.telefone,
          data_aniversario: formData.data_aniversario || undefined,
          preferencias: formData.preferencias.trim(),
          observacoes: formData.observacoes.trim(),
          historico_compras: [],
        });
        console.log('✅ VIP LOCAL - Cliente salvo');
      }

      await loadClients();
      resetForm();
    } catch (err) {
      console.error('❌ VIP LOCAL - Erro ao salvar:', err);
      setError('Erro ao salvar cliente VIP');
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (client: VIPClient) => {
    setEditingClient(client);
    setFormData({
      nome: client.nome,
      telefone: client.telefone,
      data_aniversario: client.data_aniversario || '',
      preferencias: client.preferencias || '',
      observacoes: client.observacoes || '',
    });
    setShowForm(true);
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Tem certeza que deseja excluir este cliente VIP?')) return;

    try {
      console.log('🗑️ VIP LOCAL - Deletando cliente:', id);
      await storage.deleteVIP(id);
      console.log('✅ VIP LOCAL - Cliente deletado');
      await loadClients();
    } catch (err) {
      console.error('❌ VIP LOCAL - Erro ao deletar:', err);
      alert('Erro ao excluir cliente VIP');
    }
  };

  const resetForm = () => {
    setFormData({
      nome: '',
      telefone: '',
      data_aniversario: '',
      preferencias: '',
      observacoes: '',
    });
    setEditingClient(null);
    setShowForm(false);
    setError('');
  };

  const filteredClients = clients.filter(client =>
    client.nome.toLowerCase().includes(searchTerm.toLowerCase()) ||
    client.telefone.includes(searchTerm)
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-purple-900/20 to-gray-900 pt-20 px-4 pb-32">
      <div className="max-w-6xl mx-auto">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="text-responsive-3xl font-bold text-white mb-2 flex items-center gap-3">
              <div className="w-10 h-10 sm:w-12 sm:h-12 bg-gradient-to-br from-purple-500 to-pink-600 rounded-xl flex items-center justify-center">
                <Star className="w-5 h-5 sm:w-6 sm:h-6 text-white" />
              </div>
              Clientes VIP
            </h1>
            <p className="text-responsive-base text-purple-300">
              {clients.length} {clients.length === 1 ? 'cliente especial' : 'clientes especiais'}
            </p>
          </div>

          <button
            onClick={() => {
              resetForm();
              setShowForm(true);
            }}
            className="px-6 py-3 bg-gradient-to-r from-purple-500 to-pink-600 text-white font-bold rounded-xl shadow-lg hover:scale-105 transition-all flex items-center gap-2 w-full sm:w-auto justify-center"
          >
            <Plus className="w-5 h-5" />
            Novo VIP
          </button>
        </div>

        <div className="mb-6">
          <div className="relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-purple-400" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Buscar por nome ou telefone..."
              className="w-full pl-12 pr-4 py-4 bg-black/30 border border-purple-500/30 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:border-purple-400 focus:ring-2 focus:ring-purple-400/30"
            />
          </div>
        </div>

        {loading ? (
          <div className="text-center py-12">
            <div className="inline-block w-12 h-12 border-4 border-purple-500 border-t-transparent rounded-full animate-spin"></div>
            <p className="text-purple-300 mt-4">Carregando clientes VIP...</p>
          </div>
        ) : filteredClients.length === 0 ? (
          <div className="text-center py-12 bg-black/20 border-2 border-dashed border-purple-500/30 rounded-2xl">
            <Star className="w-16 h-16 text-purple-500/50 mx-auto mb-4" />
            <p className="text-responsive-xl text-purple-300 font-semibold mb-2">
              {searchTerm ? 'Nenhum cliente encontrado' : 'Nenhum cliente VIP cadastrado'}
            </p>
            <p className="text-responsive-sm text-gray-400">
              {searchTerm
                ? 'Tente buscar por outro nome ou telefone'
                : 'Adicione seus melhores clientes para acompanhamento especial'}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredClients.map((client) => (
              <div
                key={client.id}
                className="bg-gradient-to-br from-gray-800/50 to-gray-900/50 border border-purple-500/30 rounded-xl p-5 hover:border-purple-400/50 transition-all"
              >
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <div className="w-10 h-10 bg-gradient-to-br from-purple-500 to-pink-600 rounded-full flex items-center justify-center flex-shrink-0">
                      <Sparkles className="w-5 h-5 text-white" />
                    </div>
                    <div>
                      <h3 className="text-responsive-lg font-bold text-white">{client.nome}</h3>
                    </div>
                  </div>
                </div>

                <div className="space-y-2 mb-4">
                  <div className="flex items-center gap-2 text-responsive-sm text-gray-300">
                    <Phone className="w-4 h-4 text-purple-400" />
                    <a href={`tel:${client.telefone}`} className="hover:text-purple-400">
                      {client.telefone}
                    </a>
                  </div>

                  {client.data_aniversario && (
                    <div className="flex items-center gap-2 text-responsive-sm text-gray-300">
                      <Cake className="w-4 h-4 text-pink-400" />
                      {new Date(client.data_aniversario + 'T00:00:00').toLocaleDateString('pt-BR')}
                    </div>
                  )}

                  {client.preferencias && (
                    <div className="mt-2 p-2 bg-purple-500/10 border border-purple-500/30 rounded-lg">
                      <p className="text-responsive-xs text-purple-300">
                        <strong>Preferências:</strong> {client.preferencias}
                      </p>
                    </div>
                  )}

                  {client.observacoes && (
                    <div className="mt-2 p-2 bg-blue-500/10 border border-blue-500/30 rounded-lg">
                      <p className="text-responsive-xs text-blue-300">
                        <strong>Notas:</strong> {client.observacoes}
                      </p>
                    </div>
                  )}
                </div>

                <div className="flex gap-2">
                  <a
                    href={`https://wa.me/${client.telefone.replace(/\D/g, '')}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-1 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg transition-colors flex items-center justify-center gap-2 text-responsive-sm font-semibold"
                  >
                    <MessageCircle className="w-4 h-4" />
                    WhatsApp
                  </a>
                  <button
                    onClick={() => handleEdit(client)}
                    className="p-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors"
                  >
                    <Edit2 className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => handleDelete(client.id)}
                    className="p-2 bg-red-600 hover:bg-red-700 text-white rounded-lg transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {showForm && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-gradient-to-br from-gray-800 to-gray-900 rounded-2xl border-2 border-purple-500/50 p-6 sm:p-8 max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 sm:w-12 sm:h-12 bg-gradient-to-br from-purple-500 to-pink-600 rounded-xl flex items-center justify-center">
                  <Star className="w-5 h-5 sm:w-6 sm:h-6 text-white" />
                </div>
                <div>
                  <h2 className="text-responsive-2xl font-bold text-white">
                    {editingClient ? 'Editar' : 'Novo'} Cliente VIP
                  </h2>
                  <p className="text-responsive-sm text-purple-300">Preencha as informações do cliente</p>
                </div>
              </div>
              <button
                onClick={resetForm}
                className="p-2 bg-gray-700 hover:bg-gray-600 rounded-lg transition-colors"
              >
                <X className="w-5 h-5 text-white" />
              </button>
            </div>

            {error && (
              <div className="mb-6 bg-red-500/10 border-2 border-red-500/50 rounded-xl p-4">
                <div className="flex items-center gap-2">
                  <AlertCircle className="w-5 h-5 text-red-400 flex-shrink-0" />
                  <p className="text-red-300 text-sm">{error}</p>
                </div>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label className="block text-responsive-sm font-semibold text-purple-300 mb-2">
                  Nome Completo *
                </label>
                <input
                  type="text"
                  value={formData.nome}
                  onChange={(e) => setFormData({ ...formData, nome: e.target.value })}
                  placeholder="João Silva"
                  className="w-full px-4 py-3 bg-black/30 border border-purple-500/30 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:border-purple-400 focus:ring-2 focus:ring-purple-400/30"
                />
              </div>

              <div>
                <label className="block text-responsive-sm font-semibold text-purple-300 mb-2">
                  Telefone *
                </label>
                <input
                  type="tel"
                  value={formData.telefone}
                  onChange={(e) =>
                    setFormData({ ...formData, telefone: formatPhoneInput(e.target.value) })
                  }
                  placeholder="(11) 98765-4321"
                  className="w-full px-4 py-3 bg-black/30 border border-purple-500/30 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:border-purple-400 focus:ring-2 focus:ring-purple-400/30"
                />
              </div>

              <div>
                <label className="block text-responsive-sm font-semibold text-purple-300 mb-2">
                  Data de Aniversário
                </label>
                <input
                  type="date"
                  value={formData.data_aniversario}
                  onChange={(e) =>
                    setFormData({ ...formData, data_aniversario: e.target.value })
                  }
                  className="w-full px-4 py-3 bg-black/30 border border-purple-500/30 rounded-xl text-white focus:outline-none focus:border-purple-400 focus:ring-2 focus:ring-purple-400/30"
                />
              </div>

              <div>
                <label className="block text-responsive-sm font-semibold text-purple-300 mb-2">
                  Preferências
                </label>
                <input
                  type="text"
                  value={formData.preferencias}
                  onChange={(e) => setFormData({ ...formData, preferencias: e.target.value })}
                  placeholder="Ex: Roupas esportivas, cores escuras..."
                  className="w-full px-4 py-3 bg-black/30 border border-purple-500/30 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:border-purple-400 focus:ring-2 focus:ring-purple-400/30"
                />
              </div>

              <div>
                <label className="block text-responsive-sm font-semibold text-purple-300 mb-2">
                  Observações
                </label>
                <textarea
                  value={formData.observacoes}
                  onChange={(e) => setFormData({ ...formData, observacoes: e.target.value })}
                  placeholder="Anotações importantes sobre o cliente..."
                  rows={3}
                  className="w-full px-4 py-3 bg-black/30 border border-purple-500/30 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:border-purple-400 focus:ring-2 focus:ring-purple-400/30 resize-none"
                />
              </div>

              <div className="flex gap-3 pt-4">
                <button
                  type="button"
                  onClick={resetForm}
                  disabled={saving}
                  className="flex-1 py-3 bg-gray-700 hover:bg-gray-600 text-white font-bold rounded-xl transition-colors disabled:opacity-50"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="flex-1 py-3 bg-gradient-to-r from-purple-500 to-pink-600 hover:from-purple-600 hover:to-pink-700 text-white font-bold rounded-xl shadow-lg transition-all disabled:opacity-50"
                >
                  {saving ? 'Salvando...' : editingClient ? 'Atualizar' : 'Salvar'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
