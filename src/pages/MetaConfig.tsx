import { useState, useEffect } from 'react';
import { ArrowLeft, Target, Calendar, Save, AlertCircle, Edit2 } from 'lucide-react';
import { storage, MetaCycle } from '../lib/storage';
import { supabase } from '../lib/supabase';
import EditMetaPeriodModal from '../components/EditMetaPeriodModal';

interface MetaConfigProps {
  onNavigate: (page: string) => void;
  vendedorId: string;
}

export default function MetaConfig({ onNavigate, vendedorId }: MetaConfigProps) {
  const [formData, setFormData] = useState({
    data_inicio: '',
    data_fim: '',
    meta_valor: '',
  });

  const [currentCycle, setCurrentCycle] = useState<MetaCycle | null>(null);
  const [saving, setSaving] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [undoTimeout, setUndoTimeout] = useState<NodeJS.Timeout | null>(null);
  const [lastChange, setLastChange] = useState<any>(null);

  useEffect(() => {
    loadCurrentCycle();
    setDefaultDates();
  }, []);

  const loadCurrentCycle = async () => {
    try {
      await storage.init();
      const cycle = await storage.getCurrentMetaCycle(vendedorId);
      if (cycle) {
        setCurrentCycle(cycle);
        setFormData({
          data_inicio: cycle.data_inicio.split('T')[0],
          data_fim: cycle.data_fim.split('T')[0],
          meta_valor: cycle.meta_valor.toString(),
        });
      }
    } catch (error) {
      console.error('Erro ao carregar ciclo:', error);
    }
  };

  const setDefaultDates = () => {
    const hoje = new Date();
    const dia = hoje.getDate();

    let inicio: Date;
    let fim: Date;

    if (dia >= 26) {
      inicio = new Date(hoje.getFullYear(), hoje.getMonth(), 26);
      fim = new Date(hoje.getFullYear(), hoje.getMonth() + 1, 25);
    } else {
      inicio = new Date(hoje.getFullYear(), hoje.getMonth() - 1, 26);
      fim = new Date(hoje.getFullYear(), hoje.getMonth(), 25);
    }

    if (!formData.data_inicio) {
      setFormData(prev => ({
        ...prev,
        data_inicio: inicio.toISOString().split('T')[0],
        data_fim: fim.toISOString().split('T')[0],
      }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const metaValor = parseFloat(formData.meta_valor);

    if (isNaN(metaValor) || metaValor <= 0) {
      alert('Meta inválida! Digite um valor maior que zero.');
      return;
    }

    const inicio = new Date(formData.data_inicio);
    const fim = new Date(formData.data_fim);

    if (fim <= inicio) {
      alert('Data final deve ser posterior à data inicial!');
      return;
    }

    setSaving(true);

    try {
      await storage.setMetaCycle({
        vendedor_id: vendedorId,
        data_inicio: inicio.toISOString(),
        data_fim: fim.toISOString(),
        meta_valor: metaValor,
      });

      setShowSuccess(true);

      setTimeout(() => {
        onNavigate('seller-home');
      }, 2000);
    } catch (error) {
      console.error('Erro ao salvar meta:', error);
      alert('❌ Erro ao salvar meta. Tente novamente.');
      setSaving(false);
    }
  };

  const handleEditPeriod = async (newStart: string, newEnd: string, reason: string) => {
    if (!currentCycle) return;

    try {
      const oldStart = currentCycle.data_inicio.split('T')[0];
      const oldEnd = currentCycle.data_fim.split('T')[0];

      await supabase.from('meta_cycles_history').insert({
        seller_id: vendedorId,
        cycle_id: currentCycle.id,
        old_period_start: oldStart,
        old_period_end: oldEnd,
        new_period_start: newStart,
        new_period_end: newEnd,
        reason: reason,
        changed_by: vendedorId,
      });

      const updatedCycle: MetaCycle = {
        ...currentCycle,
        data_inicio: new Date(newStart + 'T00:00:00').toISOString(),
        data_fim: new Date(newEnd + 'T00:00:00').toISOString(),
      };

      await storage.updateMetaCycle(updatedCycle);

      setLastChange({ oldStart, oldEnd, newStart, newEnd, cycle: updatedCycle });

      const timeout = setTimeout(() => {
        setLastChange(null);
      }, 60000);

      setUndoTimeout(timeout);

      await loadCurrentCycle();
      setShowEditModal(false);

      alert('✅ Período da meta atualizado! Projeções recalculadas.');
    } catch (error) {
      console.error('Erro ao editar período:', error);
      throw error;
    }
  };

  const handleUndo = async () => {
    if (!lastChange || !currentCycle) return;

    try {
      const restoredCycle: MetaCycle = {
        ...currentCycle,
        data_inicio: new Date(lastChange.oldStart + 'T00:00:00').toISOString(),
        data_fim: new Date(lastChange.oldEnd + 'T00:00:00').toISOString(),
      };

      await storage.updateMetaCycle(restoredCycle);

      if (undoTimeout) {
        clearTimeout(undoTimeout);
        setUndoTimeout(null);
      }

      setLastChange(null);
      await loadCurrentCycle();

      alert('✅ Alteração desfeita com sucesso!');
    } catch (error) {
      console.error('Erro ao desfazer:', error);
      alert('❌ Erro ao desfazer alteração');
    }
  };

  const calcularDias = () => {
    if (!formData.data_inicio || !formData.data_fim) return 0;
    const inicio = new Date(formData.data_inicio);
    const fim = new Date(formData.data_fim);
    const diff = fim.getTime() - inicio.getTime();
    return Math.ceil(diff / (1000 * 60 * 60 * 24));
  };

  const diasTotais = calcularDias();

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
            <h1 className="text-2xl sm:text-3xl font-bold text-white">Configurar Meta</h1>
            <p className="text-sm text-gray-400">
              {currentCycle ? 'Atualizar ciclo atual' : 'Criar novo ciclo de meta'}
            </p>
          </div>
        </div>

        {showSuccess && (
          <div className="mb-6 bg-green-500/20 border-2 border-green-500 rounded-2xl p-6 animate-bounce-in">
            <div className="text-center">
              <div className="w-16 h-16 bg-green-500 rounded-full flex items-center justify-center mx-auto mb-3">
                <Target className="w-8 h-8 text-white" />
              </div>
              <p className="text-green-400 font-bold text-lg">✅ Meta Configurada!</p>
              <p className="text-gray-300 text-sm mt-2">Agora você pode acompanhar seu progresso</p>
            </div>
          </div>
        )}

        <div className="bg-blue-500/10 border border-blue-500/30 rounded-xl p-4 mb-6">
          <div className="flex items-start space-x-3">
            <AlertCircle className="w-5 h-5 text-blue-400 flex-shrink-0 mt-0.5" />
            <div>
              <p className="text-blue-300 font-semibold mb-1">Como funciona?</p>
              <p className="text-gray-300 text-sm">
                Configure o período do seu ciclo de vendas (geralmente do dia 26 ao dia 25) e defina sua meta em reais. O sistema calculará automaticamente seu progresso e projeção!
              </p>
            </div>
          </div>
        </div>

        {!currentCycle && (
          <div className="bg-yellow-500/10 border border-yellow-500/30 rounded-xl p-4 mb-6">
            <div className="flex items-start space-x-3">
              <AlertCircle className="w-5 h-5 text-yellow-400 flex-shrink-0 mt-0.5" />
              <div>
                <p className="text-yellow-300 font-semibold mb-1">Nenhuma meta ativa</p>
                <p className="text-gray-300 text-sm">
                  Configure uma meta para começar a acompanhar seu progresso. Preencha o formulário abaixo.
                </p>
              </div>
            </div>
          </div>
        )}

        {currentCycle && (
          <>
            <div className="bg-gradient-to-br from-gray-800/50 to-gray-900/50 border border-cyan-500/30 rounded-xl p-5 mb-6">
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 mb-3">
                <h3 className="text-lg font-bold text-white flex items-center gap-2">
                  <Calendar className="w-5 h-5 text-cyan-400" />
                  Período Atual da Meta
                </h3>
                <button
                  type="button"
                  onClick={() => {
                    console.log('🖊️ Abrindo modal de edição');
                    setShowEditModal(true);
                  }}
                  className="px-4 py-2 bg-cyan-500/20 hover:bg-cyan-500/30 text-cyan-400 font-semibold rounded-lg transition-colors flex items-center gap-2 w-full sm:w-auto justify-center"
                >
                  <Edit2 className="w-4 h-4" />
                  Editar Período
                </button>
              </div>
              <div className="text-gray-300">
                <p className="text-sm mb-1">De: <span className="text-white font-semibold">{new Date(currentCycle.data_inicio).toLocaleDateString('pt-BR')}</span></p>
                <p className="text-sm">Até: <span className="text-white font-semibold">{new Date(currentCycle.data_fim).toLocaleDateString('pt-BR')}</span></p>
              </div>
            </div>

            {lastChange && (
              <div className="bg-yellow-500/10 border-2 border-yellow-500/50 rounded-xl p-4 mb-6">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <AlertCircle className="w-5 h-5 text-yellow-400" />
                    <p className="text-yellow-300 text-sm font-semibold">Período alterado recentemente</p>
                  </div>
                  <button
                    type="button"
                    onClick={handleUndo}
                    className="px-3 py-1.5 bg-yellow-500/20 hover:bg-yellow-500/30 text-yellow-400 text-sm font-semibold rounded-lg transition-colors flex items-center gap-1"
                  >
                    <Edit2 className="w-3 h-3" />
                    Desfazer
                  </button>
                </div>
              </div>
            )}
          </>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-sm font-semibold text-cyan-300 mb-2 flex items-center space-x-2">
              <Calendar className="w-4 h-4" />
              <span>Data de Início *</span>
            </label>
            <input
              type="date"
              value={formData.data_inicio}
              onChange={(e) => setFormData({ ...formData, data_inicio: e.target.value })}
              required
              className="w-full px-4 py-3 bg-black/30 border border-cyan-500/30 rounded-xl text-white focus:outline-none focus:border-cyan-400 focus:ring-2 focus:ring-cyan-400/30 text-base"
            />
            <p className="text-gray-400 text-xs mt-1">Geralmente dia 26</p>
          </div>

          <div>
            <label className="block text-sm font-semibold text-cyan-300 mb-2 flex items-center space-x-2">
              <Calendar className="w-4 h-4" />
              <span>Data de Término *</span>
            </label>
            <input
              type="date"
              value={formData.data_fim}
              onChange={(e) => setFormData({ ...formData, data_fim: e.target.value })}
              required
              className="w-full px-4 py-3 bg-black/30 border border-cyan-500/30 rounded-xl text-white focus:outline-none focus:border-cyan-400 focus:ring-2 focus:ring-cyan-400/30 text-base"
            />
            <p className="text-gray-400 text-xs mt-1">Geralmente dia 25 do mês seguinte</p>
          </div>

          {diasTotais > 0 && (
            <div className="bg-purple-500/10 border border-purple-500/30 rounded-xl p-4">
              <p className="text-purple-300 text-sm">
                📅 Duração do ciclo: <strong>{diasTotais} dias</strong>
              </p>
            </div>
          )}

          <div>
            <label className="block text-sm font-semibold text-cyan-300 mb-2 flex items-center space-x-2">
              <Target className="w-4 h-4" />
              <span>Meta (R$) *</span>
            </label>
            <input
              type="number"
              step="0.01"
              min="0"
              value={formData.meta_valor}
              onChange={(e) => setFormData({ ...formData, meta_valor: e.target.value })}
              placeholder="10000.00"
              required
              className="w-full px-4 py-3 bg-black/30 border border-cyan-500/30 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:border-cyan-400 focus:ring-2 focus:ring-cyan-400/30 text-base"
            />
            <p className="text-gray-400 text-xs mt-1">Valor total que você precisa vender neste período</p>
          </div>

          {formData.meta_valor && diasTotais > 0 && parseFloat(formData.meta_valor) > 0 && (
            <div className="bg-gradient-to-br from-cyan-500/10 to-blue-500/10 border border-cyan-500/30 rounded-xl p-5">
              <p className="text-cyan-300 font-semibold mb-3">📊 Análise da Meta</p>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-400">Meta Total:</span>
                  <span className="text-white font-bold">
                    R$ {parseFloat(formData.meta_valor).toLocaleString('pt-BR')}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-400">Média Diária Necessária:</span>
                  <span className="text-cyan-400 font-bold">
                    R$ {(parseFloat(formData.meta_valor) / diasTotais).toFixed(2)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-400">Dias no Ciclo:</span>
                  <span className="text-white font-bold">{diasTotais} dias</span>
                </div>
              </div>
            </div>
          )}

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
                  <span>{currentCycle ? 'Atualizar Meta' : 'Salvar Meta'}</span>
                </div>
              )}
            </button>
          </div>
        </form>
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

      {currentCycle && (
        <EditMetaPeriodModal
          isOpen={showEditModal}
          onClose={() => setShowEditModal(false)}
          currentStart={currentCycle.data_inicio.split('T')[0]}
          currentEnd={currentCycle.data_fim.split('T')[0]}
          currentMeta={currentCycle.meta_valor}
          vendedorId={vendedorId}
          cycleId={currentCycle.id!}
          onSave={handleEditPeriod}
        />
      )}
    </div>
  );
}
