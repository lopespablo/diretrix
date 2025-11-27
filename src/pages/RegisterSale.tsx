import { useState, useEffect } from 'react';
import { ArrowLeft, Save, Calendar, DollarSign, Package, MessageSquare } from 'lucide-react';
import { storage, SaleRecord, VIPClient } from '../lib/storage';

interface RegisterSaleProps {
  onNavigate: (page: string) => void;
  vendedorId: string;
}

export default function RegisterSale({ onNavigate, vendedorId }: RegisterSaleProps) {
  const [formData, setFormData] = useState({
    timestamp: new Date().toISOString().slice(0, 16),
    valor: '',
    pecas: '',
    resultado: 'vitoria' as 'vitoria' | 'derrota',
    atendimento: true,
    observacao: '',
    cliente_id: '',
  });

  const [vips, setVips] = useState<VIPClient[]>([]);
  const [saving, setSaving] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);

  useEffect(() => {
    loadVIPs();
  }, []);

  const loadVIPs = async () => {
    try {
      await storage.init();
      const vipsData = await storage.getAllVIPs(vendedorId);
      setVips(vipsData);
    } catch (error) {
      console.error('Erro ao carregar VIPs:', error);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const valor = parseFloat(formData.valor);
    const pecas = parseInt(formData.pecas);

    if (isNaN(valor) || valor < 0) {
      alert('Valor inválido! Digite um valor maior ou igual a zero.');
      return;
    }

    if (isNaN(pecas) || pecas < 0) {
      alert('Quantidade de peças inválida! Digite um número maior ou igual a zero.');
      return;
    }

    setSaving(true);

    try {
      await storage.addSale({
        timestamp: new Date(formData.timestamp).toISOString(),
        valor,
        pecas,
        resultado: formData.resultado,
        atendimento: formData.atendimento,
        observacao: formData.observacao,
        cliente_id: formData.cliente_id || undefined,
        vendedor_id: vendedorId,
      });

      setShowSuccess(true);

      setTimeout(() => {
        setShowSuccess(false);
        setFormData({
          timestamp: new Date().toISOString().slice(0, 16),
          valor: '',
          pecas: '',
          resultado: 'vitoria',
          atendimento: true,
          observacao: '',
          cliente_id: '',
        });
        setSaving(false);
      }, 2000);

      setTimeout(() => {
        onNavigate('seller-home');
      }, 2500);
    } catch (error) {
      console.error('Erro ao salvar venda:', error);
      alert('❌ Erro ao salvar venda. Tente novamente.');
      setSaving(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-blue-900/20 to-gray-900 pt-20 px-4 pb-32">
      <div className="max-w-2xl mx-auto">
        <div className="flex items-center space-x-3 mb-6">
          <button
            onClick={() => onNavigate('seller-home')}
            className="p-2 bg-gray-800 hover:bg-gray-700 rounded-lg transition-colors"
          >
            <ArrowLeft className="w-6 h-6 text-white" />
          </button>
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-white">Registrar Venda</h1>
            <p className="text-sm text-gray-400">Preencha os dados da venda</p>
          </div>
        </div>

        {showSuccess && (
          <div className="mb-6 bg-green-500/20 border-2 border-green-500 rounded-2xl p-6 animate-bounce-in">
            <div className="text-center">
              <div className="w-16 h-16 bg-green-500 rounded-full flex items-center justify-center mx-auto mb-3">
                <Save className="w-8 h-8 text-white" />
              </div>
              <p className="text-green-400 font-bold text-lg">✅ Venda Salva com Sucesso!</p>
              <p className="text-gray-300 text-sm mt-2">Seus dados estão seguros no dispositivo</p>
            </div>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <button
              type="button"
              onClick={() => setFormData({ ...formData, resultado: 'vitoria' })}
              className={`p-6 rounded-2xl border-2 transition-all ${
                formData.resultado === 'vitoria'
                  ? 'bg-green-500/20 border-green-500 scale-105'
                  : 'bg-gray-800/50 border-gray-700 hover:border-gray-600'
              }`}
            >
              <p className="text-2xl mb-2">✅</p>
              <p className={`font-bold ${formData.resultado === 'vitoria' ? 'text-green-400' : 'text-gray-400'}`}>
                Vitória
              </p>
            </button>

            <button
              type="button"
              onClick={() => setFormData({ ...formData, resultado: 'derrota' })}
              className={`p-6 rounded-2xl border-2 transition-all ${
                formData.resultado === 'derrota'
                  ? 'bg-red-500/20 border-red-500 scale-105'
                  : 'bg-gray-800/50 border-gray-700 hover:border-gray-600'
              }`}
            >
              <p className="text-2xl mb-2">❌</p>
              <p className={`font-bold ${formData.resultado === 'derrota' ? 'text-red-400' : 'text-gray-400'}`}>
                Derrota
              </p>
            </button>
          </div>

          <div className="bg-blue-500/10 border border-blue-500/30 rounded-xl p-4">
            <label className="flex items-center space-x-3 cursor-pointer">
              <input
                type="checkbox"
                checked={formData.atendimento}
                onChange={(e) => setFormData({ ...formData, atendimento: e.target.checked })}
                className="w-5 h-5 rounded border-cyan-500/30 bg-black/30 text-cyan-500 focus:ring-2 focus:ring-cyan-400"
              />
              <span className="text-white font-semibold">Foi um atendimento?</span>
            </label>
            <p className="text-gray-400 text-xs mt-2 ml-8">
              Marque se você atendeu pessoalmente o cliente (usado no cálculo de PA, VA e Taxa de Conversão)
            </p>
          </div>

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

          <div>
            <label className="block text-sm font-semibold text-cyan-300 mb-2 flex items-center space-x-2">
              <DollarSign className="w-4 h-4" />
              <span>Valor (R$) *</span>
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
              <span>Quantidade de Peças *</span>
            </label>
            <input
              type="number"
              min="0"
              value={formData.pecas}
              onChange={(e) => setFormData({ ...formData, pecas: e.target.value })}
              placeholder="1"
              required
              className="w-full px-4 py-3 bg-black/30 border border-cyan-500/30 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:border-cyan-400 focus:ring-2 focus:ring-cyan-400/30 text-base"
            />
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

          <div className="pt-4">
            <button
              type="submit"
              disabled={saving}
              className="w-full py-4 bg-gradient-to-r from-cyan-500 to-blue-600 text-white font-bold rounded-xl shadow-lg hover:scale-105 transition-all disabled:opacity-50 disabled:cursor-not-allowed active:scale-95 text-lg"
            >
              {saving ? (
                <div className="flex items-center justify-center space-x-2">
                  <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                  <span>Salvando...</span>
                </div>
              ) : (
                <div className="flex items-center justify-center space-x-2">
                  <Save className="w-6 h-6" />
                  <span>Salvar Venda</span>
                </div>
              )}
            </button>
          </div>
        </form>

        <div className="mt-6 bg-blue-500/10 border border-blue-500/30 rounded-xl p-4">
          <p className="text-blue-300 text-sm text-center">
            💡 <strong>Dica:</strong> Todos os dados são salvos automaticamente no seu dispositivo e não serão perdidos!
          </p>
        </div>
      </div>

      <style>{`
        @keyframes bounce-in {
          0% {
            opacity: 0;
            transform: scale(0.9);
          }
          50% {
            transform: scale(1.05);
          }
          100% {
            opacity: 1;
            transform: scale(1);
          }
        }

        .animate-bounce-in {
          animation: bounce-in 0.5s ease-out;
        }
      `}</style>
    </div>
  );
}
