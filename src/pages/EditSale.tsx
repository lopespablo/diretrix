import { useState, useEffect } from 'react';
import { ArrowLeft, Save, Calendar, DollarSign, Package, MessageSquare, Users, XCircle } from 'lucide-react';
import { storage, SaleRecord, VIPClient } from '../lib/storage';

interface EditSaleProps {
  onNavigate: (page: string) => void;
  vendedorId: string;
  saleId: string;
}

export default function EditSale({ onNavigate, vendedorId, saleId }: EditSaleProps) {
  const [formData, setFormData] = useState({
    timestamp: '',
    valor: '',
    pecas: '',
    atd_com_venda: '',
    derrotas: '',
    boletas: '',
    observacao: '',
    cliente_id: '',
  });

  const [vips, setVips] = useState<VIPClient[]>([]);
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      await storage.init();
      const vipsData = await storage.getAllVIPs(vendedorId);
      setVips(vipsData);

      const sale = await storage.getSale(saleId);
      if (sale) {
        setFormData({
          timestamp: new Date(sale.timestamp).toISOString().slice(0, 16),
          valor: sale.valor.toString(),
          pecas: sale.pecas.toString(),
          atd_com_venda: sale.atd_com_venda.toString(),
          derrotas: sale.derrotas.toString(),
          boletas: sale.boletas.toString(),
          observacao: sale.observacao || '',
          cliente_id: sale.cliente_id || '',
        });
      }
    } catch (error) {
      console.error('Erro ao carregar dados:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const valor = parseFloat(formData.valor);
    const pecas = parseInt(formData.pecas);
    const atdComVenda = parseInt(formData.atd_com_venda) || 0;
    const derrotas = parseInt(formData.derrotas) || 0;
    const boletas = parseInt(formData.boletas) || 0;

    if (isNaN(valor) || valor < 0) {
      alert('Valor inválido!');
      return;
    }

    if (isNaN(pecas) || pecas < 0) {
      alert('Quantidade de peças inválida!');
      return;
    }

    setSaving(true);

    try {
      await storage.updateSale(saleId, {
        timestamp: new Date(formData.timestamp).toISOString(),
        valor,
        pecas,
        atd_com_venda: atdComVenda,
        derrotas,
        boletas,
        observacao: formData.observacao,
        cliente_id: formData.cliente_id || undefined,
      });

      alert('✅ Venda atualizada com sucesso!');
      onNavigate('sales-list');
    } catch (error) {
      console.error('Erro ao atualizar venda:', error);
      alert('❌ Erro ao atualizar venda. Tente novamente.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-blue-900/20 to-gray-900 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-cyan-400 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-white text-lg">Carregando venda...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-blue-900/20 to-gray-900 pt-20 px-4 pb-32">
      <div className="max-w-2xl mx-auto">
        <div className="flex items-center space-x-3 mb-6">
          <button
            onClick={() => onNavigate('sales-list')}
            className="p-2 bg-gray-800 hover:bg-gray-700 rounded-lg transition-colors"
          >
            <ArrowLeft className="w-6 h-6 text-white" />
          </button>
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-white">Editar Venda</h1>
            <p className="text-sm text-gray-400">Corrija os dados da venda</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-sm font-semibold text-cyan-300 mb-2 flex items-center space-x-2">
              <Calendar className="w-4 h-4" />
              <span>Data e Hora *</span>
            </label>
            <input
              type="datetime-local"
              value={formData.timestamp}
              onChange={(e) => setFormData({ ...formData, timestamp: e.target.value })}
              required
              className="w-full px-4 py-3 bg-black/30 border border-cyan-500/30 rounded-xl text-white focus:outline-none focus:border-cyan-400 focus:ring-2 focus:ring-cyan-400/30 text-base"
            />
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold text-cyan-300 mb-2 flex items-center space-x-2">
                <DollarSign className="w-4 h-4" />
                <span>Valor Vendido (R$) *</span>
              </label>
              <input
                type="number"
                step="0.01"
                min="0"
                value={formData.valor}
                onChange={(e) => setFormData({ ...formData, valor: e.target.value })}
                placeholder="0,00"
                required
                className="w-full px-4 py-3 bg-black/30 border border-cyan-500/30 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:border-cyan-400 focus:ring-2 focus:ring-cyan-400/30 text-base"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-cyan-300 mb-2 flex items-center space-x-2">
                <Package className="w-4 h-4" />
                <span>Peças Vendidas *</span>
              </label>
              <input
                type="number"
                min="0"
                value={formData.pecas}
                onChange={(e) => setFormData({ ...formData, pecas: e.target.value })}
                placeholder="0"
                required
                className="w-full px-4 py-3 bg-black/30 border border-cyan-500/30 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:border-cyan-400 focus:ring-2 focus:ring-cyan-400/30 text-base"
              />
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div className="bg-gradient-to-br from-green-500/10 to-emerald-600/10 border border-green-500/30 rounded-xl p-5">
              <label className="block text-sm font-semibold text-green-200 mb-2 flex items-center space-x-2">
                <Users className="w-5 h-5" />
                <span>ATD C/VD (com venda)</span>
              </label>
              <input
                type="number"
                min="0"
                value={formData.atd_com_venda}
                onChange={(e) => setFormData({ ...formData, atd_com_venda: e.target.value })}
                placeholder="0"
                className="w-full px-4 py-3 bg-black/30 border border-green-500/30 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:border-green-400 focus:ring-2 focus:ring-green-400/30 text-base"
              />
              <p className="text-green-300 text-xs mt-2">Atendimentos que resultaram em venda</p>
            </div>

            <div className="bg-gradient-to-br from-red-500/10 to-pink-600/10 border border-red-500/30 rounded-xl p-5">
              <label className="block text-sm font-semibold text-red-200 mb-2 flex items-center space-x-2">
                <XCircle className="w-5 h-5" />
                <span>Derrotas (ATD S/VD)</span>
              </label>
              <input
                type="number"
                min="0"
                value={formData.derrotas}
                onChange={(e) => setFormData({ ...formData, derrotas: e.target.value })}
                placeholder="0"
                className="w-full px-4 py-3 bg-black/30 border border-red-500/30 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:border-red-400 focus:ring-2 focus:ring-red-400/30 text-base"
              />
              <p className="text-red-300 text-xs mt-2">Atendimentos sem venda</p>
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold text-purple-300 mb-2">Boletas Adicionais</label>
            <input
              type="number"
              min="0"
              value={formData.boletas}
              onChange={(e) => setFormData({ ...formData, boletas: e.target.value })}
              placeholder="0"
              className="w-full px-4 py-3 bg-black/30 border border-purple-500/30 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:border-purple-400 focus:ring-2 focus:ring-purple-400/30 text-base"
            />
            <p className="text-gray-400 text-xs mt-1">Vendas extras além dos atendimentos</p>
          </div>

          {vips.length > 0 && (
            <div>
              <label className="block text-sm font-semibold text-cyan-300 mb-2">Cliente VIP (opcional)</label>
              <select
                value={formData.cliente_id}
                onChange={(e) => setFormData({ ...formData, cliente_id: e.target.value })}
                className="w-full px-4 py-3 bg-black/30 border border-cyan-500/30 rounded-xl text-white focus:outline-none focus:border-cyan-400 focus:ring-2 focus:ring-cyan-400/30 text-base"
              >
                <option value="">Selecione um cliente...</option>
                {vips.map((vip) => (
                  <option key={vip.id} value={vip.id}>
                    {vip.nome} - {vip.telefone}
                  </option>
                ))}
              </select>
            </div>
          )}

          <div>
            <label className="block text-sm font-semibold text-cyan-300 mb-2 flex items-center space-x-2">
              <MessageSquare className="w-4 h-4" />
              <span>Observações</span>
            </label>
            <textarea
              value={formData.observacao}
              onChange={(e) => setFormData({ ...formData, observacao: e.target.value })}
              placeholder="Notas sobre a venda..."
              rows={3}
              className="w-full px-4 py-3 bg-black/30 border border-cyan-500/30 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:border-cyan-400 focus:ring-2 focus:ring-cyan-400/30 resize-none text-base"
            />
          </div>

          <div className="pt-4 flex space-x-3">
            <button
              type="button"
              onClick={() => onNavigate('sales-list')}
              className="flex-1 py-4 bg-gray-700 text-white font-bold rounded-xl hover:bg-gray-600 transition-colors text-lg"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={saving}
              className="flex-1 py-4 bg-gradient-to-r from-cyan-500 to-blue-600 text-white font-bold rounded-xl shadow-lg hover:scale-105 transition-all disabled:opacity-50 disabled:cursor-not-allowed active:scale-95 text-lg"
            >
              {saving ? (
                <div className="flex items-center justify-center space-x-2">
                  <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                  <span>Salvando...</span>
                </div>
              ) : (
                <div className="flex items-center justify-center space-x-2">
                  <Save className="w-6 h-6" />
                  <span>Salvar Alterações</span>
                </div>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
