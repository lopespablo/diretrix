import { useState, useEffect } from 'react';
import { ArrowLeft, Save, Settings, AlertCircle, CheckCircle2, Target, DollarSign, TrendingUp, Percent } from 'lucide-react';
import { storage, MetaCycle, CommissionConfig } from '../lib/storage';
import { getOrCreateCommissionConfig } from '../lib/commission';

interface CommissionSettingsProps {
  onNavigate: (page: string) => void;
  vendedorId: string;
}

export default function CommissionSettings({ onNavigate, vendedorId }: CommissionSettingsProps) {
  const [currentCycle, setCurrentCycle] = useState<MetaCycle | null>(null);
  const [formData, setFormData] = useState({
    commission_below_meta_pct: '3.5',
    commission_meet_meta_pct: '4.5',
    commission_supermeta_pct: '5.0',
    supermeta_multiplier: '1.30',
    bonus_pa_pct: '0.25',
    bonus_va_pct: '0.25',
    pa_target: '2.5',
    va_target: '350',
  });

  const [saving, setSaving] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, [vendedorId]);

  const loadData = async () => {
    try {
      await storage.init();
      const cycle = await storage.getCurrentMetaCycle(vendedorId);
      setCurrentCycle(cycle);

      if (cycle) {
        const config = await getOrCreateCommissionConfig('loja-local-001', cycle.id);
        setFormData({
          commission_below_meta_pct: (config.commission_below_meta_pct * 100).toFixed(2),
          commission_meet_meta_pct: (config.commission_meet_meta_pct * 100).toFixed(2),
          commission_supermeta_pct: (config.commission_supermeta_pct * 100).toFixed(2),
          supermeta_multiplier: config.supermeta_multiplier.toFixed(2),
          bonus_pa_pct: (config.bonus_pa_pct * 100).toFixed(2),
          bonus_va_pct: (config.bonus_va_pct * 100).toFixed(2),
          pa_target: config.pa_target.toFixed(1),
          va_target: config.va_target.toFixed(0),
        });
      }
    } catch (error) {
      console.error('Erro ao carregar dados:', error);
    } finally {
      setLoading(false);
    }
  };

  const validate = (): boolean => {
    setError('');

    const belowMeta = parseFloat(formData.commission_below_meta_pct);
    const meetMeta = parseFloat(formData.commission_meet_meta_pct);
    const supermeta = parseFloat(formData.commission_supermeta_pct);
    const multiplier = parseFloat(formData.supermeta_multiplier);
    const paBonus = parseFloat(formData.bonus_pa_pct);
    const vaBonus = parseFloat(formData.bonus_va_pct);
    const paTarget = parseFloat(formData.pa_target);
    const vaTarget = parseFloat(formData.va_target);

    if (isNaN(belowMeta) || belowMeta < 0 || belowMeta > 100) {
      setError('Comissão abaixo da meta deve estar entre 0 e 100%');
      return false;
    }

    if (isNaN(meetMeta) || meetMeta < 0 || meetMeta > 100) {
      setError('Comissão na meta deve estar entre 0 e 100%');
      return false;
    }

    if (isNaN(supermeta) || supermeta < 0 || supermeta > 100) {
      setError('Comissão na supermeta deve estar entre 0 e 100%');
      return false;
    }

    if (isNaN(multiplier) || multiplier < 1.0 || multiplier > 10.0) {
      setError('Multiplicador da supermeta deve estar entre 1.0 e 10.0');
      return false;
    }

    if (isNaN(paBonus) || paBonus < 0 || paBonus > 10) {
      setError('Bônus PA deve estar entre 0 e 10%');
      return false;
    }

    if (isNaN(vaBonus) || vaBonus < 0 || vaBonus > 10) {
      setError('Bônus VA deve estar entre 0 e 10%');
      return false;
    }

    if (isNaN(paTarget) || paTarget < 0 || paTarget > 100) {
      setError('Meta PA deve ser maior que 0');
      return false;
    }

    if (isNaN(vaTarget) || vaTarget < 0) {
      setError('Meta VA deve ser maior que 0');
      return false;
    }

    if (belowMeta > meetMeta) {
      setError('Comissão abaixo da meta deve ser menor que comissão na meta');
      return false;
    }

    if (meetMeta > supermeta) {
      setError('Comissão na meta deve ser menor que comissão na supermeta');
      return false;
    }

    return true;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!currentCycle) {
      setError('Nenhum ciclo ativo encontrado');
      return;
    }

    if (!validate()) return;

    setSaving(true);
    setError('');

    try {
      await storage.setCommissionConfig({
        store_id: 'loja-local-001',
        cycle_id: currentCycle.id,
        commission_below_meta_pct: parseFloat(formData.commission_below_meta_pct) / 100,
        commission_meet_meta_pct: parseFloat(formData.commission_meet_meta_pct) / 100,
        commission_supermeta_pct: parseFloat(formData.commission_supermeta_pct) / 100,
        supermeta_multiplier: parseFloat(formData.supermeta_multiplier),
        bonus_pa_pct: parseFloat(formData.bonus_pa_pct) / 100,
        bonus_va_pct: parseFloat(formData.bonus_va_pct) / 100,
        pa_target: parseFloat(formData.pa_target),
        va_target: parseFloat(formData.va_target),
      });

      setShowSuccess(true);

      setTimeout(() => {
        setShowSuccess(false);
        onNavigate('commission');
      }, 2000);
    } catch (error) {
      console.error('Erro ao salvar configurações:', error);
      setError('Erro ao salvar configurações. Tente novamente.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-blue-900/20 to-gray-900 pt-20 px-4 pb-32 flex items-center justify-center">
        <div className="text-white text-lg">Carregando...</div>
      </div>
    );
  }

  if (!currentCycle) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-blue-900/20 to-gray-900 pt-20 px-4 pb-32">
        <div className="max-w-2xl mx-auto">
          <div className="flex items-center space-x-3 mb-6">
            <button
              onClick={() => onNavigate('commission')}
              className="p-2 bg-gray-800 hover:bg-gray-700 rounded-lg transition-colors"
            >
              <ArrowLeft className="w-5 h-5 text-white" />
            </button>
            <div>
              <h1 className="text-responsive-3xl font-bold text-white">Configurações de Comissão</h1>
            </div>
          </div>
          <div className="bg-yellow-500/10 border border-yellow-500/30 rounded-2xl p-6">
            <AlertCircle className="w-12 h-12 text-yellow-400 mx-auto mb-4" />
            <p className="text-white text-center">
              Nenhum ciclo ativo encontrado. Configure sua meta primeiro.
            </p>
            <button
              onClick={() => onNavigate('meta-config')}
              className="mt-4 w-full py-3 bg-cyan-600 hover:bg-cyan-700 text-white font-bold rounded-xl transition-colors"
            >
              Configurar Meta
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-blue-900/20 to-gray-900 pt-20 px-4 pb-32">
      <div className="max-w-3xl mx-auto">
        <div className="flex items-center space-x-3 mb-6">
          <button
            onClick={() => onNavigate('commission')}
            className="p-2 bg-gray-800 hover:bg-gray-700 rounded-lg transition-colors"
          >
            <ArrowLeft className="w-5 h-5 text-white" />
          </button>
          <div>
            <h1 className="text-responsive-3xl font-bold text-white">Configurações de Comissão</h1>
            <p className="text-responsive-sm text-gray-400">Personalize as regras de comissão do ciclo</p>
          </div>
        </div>

        {error && (
          <div className="mb-6 bg-red-500/10 border-2 border-red-500/50 rounded-xl p-4">
            <div className="flex items-center gap-2">
              <AlertCircle className="w-5 h-5 text-red-400 flex-shrink-0" />
              <p className="text-red-300 text-sm">{error}</p>
            </div>
          </div>
        )}

        {showSuccess && (
          <div className="mb-6 bg-green-500/10 border-2 border-green-500/50 rounded-xl p-4">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-5 h-5 text-green-400 flex-shrink-0" />
              <p className="text-green-300 text-sm">Configurações salvas com sucesso!</p>
            </div>
          </div>
        )}

        <div className="bg-blue-500/10 border border-blue-500/30 rounded-2xl p-5 mb-6">
          <div className="flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-blue-400 flex-shrink-0 mt-0.5" />
            <div>
              <p className="text-blue-300 font-semibold mb-1">Importante:</p>
              <p className="text-gray-300 text-sm">
                • Bônus PA e VA só são aplicados <span className="font-bold text-yellow-400">se a meta do ciclo for atingida</span>
                <br />• Alterações valem para vendas futuras (não retroativo)
                <br />• Supermeta = Meta × Multiplicador (ex: R$ 45.000 × 1,30 = R$ 58.500)
              </p>
            </div>
          </div>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="bg-gradient-to-br from-gray-800 to-gray-900 border border-cyan-500/30 rounded-2xl p-6 mb-6">
            <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
              <Percent className="w-5 h-5 text-cyan-400" />
              Percentuais de Comissão
            </h2>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-cyan-300 mb-2">
                  Comissão Abaixo da Meta (%)
                </label>
                <input
                  type="number"
                  step="0.01"
                  value={formData.commission_below_meta_pct}
                  onChange={(e) => setFormData({ ...formData, commission_below_meta_pct: e.target.value })}
                  className="w-full px-4 py-3 bg-black/30 border border-cyan-500/30 rounded-xl text-white focus:outline-none focus:border-cyan-400 focus:ring-2 focus:ring-cyan-400/30"
                  placeholder="3.5"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-cyan-300 mb-2">
                  Comissão na Meta (%)
                </label>
                <input
                  type="number"
                  step="0.01"
                  value={formData.commission_meet_meta_pct}
                  onChange={(e) => setFormData({ ...formData, commission_meet_meta_pct: e.target.value })}
                  className="w-full px-4 py-3 bg-black/30 border border-cyan-500/30 rounded-xl text-white focus:outline-none focus:border-cyan-400 focus:ring-2 focus:ring-cyan-400/30"
                  placeholder="4.5"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-cyan-300 mb-2">
                  Comissão na Supermeta (%)
                </label>
                <input
                  type="number"
                  step="0.01"
                  value={formData.commission_supermeta_pct}
                  onChange={(e) => setFormData({ ...formData, commission_supermeta_pct: e.target.value })}
                  className="w-full px-4 py-3 bg-black/30 border border-cyan-500/30 rounded-xl text-white focus:outline-none focus:border-cyan-400 focus:ring-2 focus:ring-cyan-400/30"
                  placeholder="5.0"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-cyan-300 mb-2">
                  Multiplicador da Supermeta
                </label>
                <input
                  type="number"
                  step="0.01"
                  value={formData.supermeta_multiplier}
                  onChange={(e) => setFormData({ ...formData, supermeta_multiplier: e.target.value })}
                  className="w-full px-4 py-3 bg-black/30 border border-cyan-500/30 rounded-xl text-white focus:outline-none focus:border-cyan-400 focus:ring-2 focus:ring-cyan-400/30"
                  placeholder="1.30"
                />
                <p className="text-xs text-gray-400 mt-1">
                  Supermeta = Meta × {formData.supermeta_multiplier || '1.30'}
                  {currentCycle && ` = R$ ${(currentCycle.meta_valor * parseFloat(formData.supermeta_multiplier || '1.3')).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`}
                </p>
              </div>
            </div>
          </div>

          <div className="bg-gradient-to-br from-gray-800 to-gray-900 border border-cyan-500/30 rounded-2xl p-6 mb-6">
            <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-cyan-400" />
              Bônus PA / VA (apenas se meta atingida)
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-semibold text-green-300 mb-2">
                  Bônus PA (%)
                </label>
                <input
                  type="number"
                  step="0.01"
                  value={formData.bonus_pa_pct}
                  onChange={(e) => setFormData({ ...formData, bonus_pa_pct: e.target.value })}
                  className="w-full px-4 py-3 bg-black/30 border border-green-500/30 rounded-xl text-white focus:outline-none focus:border-green-400 focus:ring-2 focus:ring-green-400/30"
                  placeholder="0.25"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-green-300 mb-2">
                  Bônus VA (%)
                </label>
                <input
                  type="number"
                  step="0.01"
                  value={formData.bonus_va_pct}
                  onChange={(e) => setFormData({ ...formData, bonus_va_pct: e.target.value })}
                  className="w-full px-4 py-3 bg-black/30 border border-green-500/30 rounded-xl text-white focus:outline-none focus:border-green-400 focus:ring-2 focus:ring-green-400/30"
                  placeholder="0.25"
                />
              </div>
            </div>
          </div>

          <div className="bg-gradient-to-br from-gray-800 to-gray-900 border border-cyan-500/30 rounded-2xl p-6 mb-6">
            <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
              <Target className="w-5 h-5 text-cyan-400" />
              Metas PA / VA
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-semibold text-purple-300 mb-2">
                  Meta PA (peças/atendimento)
                </label>
                <input
                  type="number"
                  step="0.1"
                  value={formData.pa_target}
                  onChange={(e) => setFormData({ ...formData, pa_target: e.target.value })}
                  className="w-full px-4 py-3 bg-black/30 border border-purple-500/30 rounded-xl text-white focus:outline-none focus:border-purple-400 focus:ring-2 focus:ring-purple-400/30"
                  placeholder="2.5"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-purple-300 mb-2">
                  Meta VA (R$ por atendimento)
                </label>
                <input
                  type="number"
                  step="1"
                  value={formData.va_target}
                  onChange={(e) => setFormData({ ...formData, va_target: e.target.value })}
                  className="w-full px-4 py-3 bg-black/30 border border-purple-500/30 rounded-xl text-white focus:outline-none focus:border-purple-400 focus:ring-2 focus:ring-purple-400/30"
                  placeholder="350"
                />
              </div>
            </div>
          </div>

          <div className="flex gap-3">
            <button
              type="button"
              onClick={() => onNavigate('commission')}
              disabled={saving}
              className="flex-1 py-3 bg-gray-700 hover:bg-gray-600 text-white font-bold rounded-xl transition-colors disabled:opacity-50"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={saving}
              className="flex-1 py-3 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-600 hover:to-blue-700 text-white font-bold rounded-xl shadow-lg transition-all disabled:opacity-50 flex items-center justify-center gap-2"
            >
              {saving ? (
                'Salvando...'
              ) : (
                <>
                  <Save className="w-5 h-5" />
                  Salvar Configurações
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
