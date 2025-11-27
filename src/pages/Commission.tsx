import { useState, useEffect } from 'react';
import { ArrowLeft, DollarSign, TrendingUp, Download, Settings, Bell, Volume2, Smartphone, Eye, CheckCircle2, XCircle } from 'lucide-react';
import { storage, MetaCycle, CommissionRecord, UserPreferences } from '../lib/storage';
import { formatCurrencyFull, formatPercentage } from '../lib/formatters';

interface CommissionProps {
  onNavigate: (page: string) => void;
  vendedorId: string;
}

export default function Commission({ onNavigate, vendedorId }: CommissionProps) {
  const [currentCycle, setCurrentCycle] = useState<MetaCycle | null>(null);
  const [commissions, setCommissions] = useState<CommissionRecord[]>([]);
  const [totalCommission, setTotalCommission] = useState(0);
  const [preferences, setPreferences] = useState<UserPreferences | null>(null);
  const [showSettings, setShowSettings] = useState(false);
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
        const commissionsData = await storage.getCommissionsByCycle(vendedorId, cycle.id);
        setCommissions(commissionsData);

        const total = commissionsData.reduce((sum, c) => sum + c.commission_value, 0);
        setTotalCommission(total);
      }

      let prefs = await storage.getUserPreferences(vendedorId);
      if (!prefs) {
        prefs = await storage.setUserPreferences({
          vendedor_id: vendedorId,
          notifications_enabled: true,
          sound_enabled: true,
          vibration_enabled: true,
          animations_enabled: true,
        });
      }
      setPreferences(prefs);
    } catch (error) {
      console.error('Erro ao carregar comissões:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleTogglePreference = async (key: keyof UserPreferences, value: boolean) => {
    if (!preferences) return;

    const updated = await storage.setUserPreferences({
      ...preferences,
      [key]: value,
    });
    setPreferences(updated);
  };

  const exportToCSV = () => {
    if (commissions.length === 0) {
      alert('Nenhuma comissão para exportar');
      return;
    }

    const headers = ['sale_id', 'date', 'seller_id', 'sale_value', 'commission_pct', 'commission_value', 'cycle_start', 'cycle_end', 'meta_batida', 'pa_indicator', 'va_indicator'];
    const rows = commissions.map((c) => [
      c.sale_id,
      new Date(c.created_at).toLocaleDateString('pt-BR'),
      c.vendedor_id,
      c.sale_value.toFixed(2),
      (c.commission_pct * 100).toFixed(2) + '%',
      c.commission_value.toFixed(2),
      currentCycle?.data_inicio.split('T')[0] || '',
      currentCycle?.data_fim.split('T')[0] || '',
      c.meta_batida ? 'Sim' : 'Não',
      c.pa_indicator ? 'Sim' : 'Não',
      c.va_indicator ? 'Sim' : 'Não',
    ]);

    const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `comissoes_${vendedorId}_${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
  };

  const exportToJSON = () => {
    if (commissions.length === 0) {
      alert('Nenhuma comissão para exportar');
      return;
    }

    const data = {
      vendedor_id: vendedorId,
      cycle: currentCycle,
      total_commission: totalCommission,
      commissions: commissions,
      exported_at: new Date().toISOString(),
    };

    const json = JSON.stringify(data, null, 2);
    const blob = new Blob([json], { type: 'application/json' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `comissoes_${vendedorId}_${new Date().toISOString().split('T')[0]}.json`;
    link.click();
  };

  const calculateMetaPercent = () => {
    if (!currentCycle) return 0;
    const totalSales = commissions.reduce((sum, c) => sum + c.sale_value, 0);
    return (totalSales / currentCycle.meta_valor) * 100;
  };

  const currentCommissionPct = commissions.length > 0 ? commissions[commissions.length - 1].commission_pct : 0.035;
  const metaPercent = calculateMetaPercent();
  const metaBatida = commissions.some((c) => c.meta_batida);
  const paIndicator = commissions.some((c) => c.pa_indicator);
  const vaIndicator = commissions.some((c) => c.va_indicator);

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-blue-900/20 to-gray-900 pt-20 px-4 pb-32 flex items-center justify-center">
        <div className="text-white text-lg">Carregando...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-blue-900/20 to-gray-900 pt-20 px-4 pb-32">
      <div className="max-w-6xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center space-x-3">
            <button
              onClick={() => onNavigate('seller-home')}
              className="p-2 bg-gray-800 hover:bg-gray-700 rounded-lg transition-colors"
            >
              <ArrowLeft className="w-5 h-5 text-white" />
            </button>
            <div>
              <h1 className="text-responsive-3xl font-bold text-white">Comissão</h1>
              <p className="text-responsive-sm text-gray-400">Acompanhe suas comissões do ciclo</p>
            </div>
          </div>
          <button
            onClick={() => setShowSettings(!showSettings)}
            className="p-2 bg-gray-800 hover:bg-gray-700 rounded-lg transition-colors"
          >
            <Settings className="w-5 h-5 text-white" />
          </button>
        </div>

        <div className="bg-gradient-to-br from-gray-800 to-gray-900 border border-cyan-500/30 rounded-2xl p-4 mb-6">
          <button
            onClick={() => onNavigate('commission-settings')}
            className="w-full py-3 bg-gradient-to-r from-purple-500 to-pink-600 hover:from-purple-600 hover:to-pink-700 text-white font-bold rounded-xl transition-all flex items-center justify-center gap-2"
          >
            <Settings className="w-5 h-5" />
            Configurar Percentuais de Comissão
          </button>
        </div>

        {showSettings && preferences && (
          <div className="bg-gradient-to-br from-gray-800 to-gray-900 border border-cyan-500/30 rounded-2xl p-6 mb-6">
            <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
              <Settings className="w-5 h-5" />
              Configurações de Notificações
            </h2>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Bell className="w-5 h-5 text-cyan-400" />
                  <div>
                    <p className="text-white font-semibold">Notificações In-App</p>
                    <p className="text-sm text-gray-400">Exibir notificação ao registrar venda</p>
                  </div>
                </div>
                <button
                  onClick={() => handleTogglePreference('notifications_enabled', !preferences.notifications_enabled)}
                  className={`w-12 h-6 rounded-full transition-colors relative ${
                    preferences.notifications_enabled ? 'bg-cyan-500' : 'bg-gray-600'
                  }`}
                >
                  <div
                    className={`absolute top-1 left-1 w-4 h-4 bg-white rounded-full transition-transform ${
                      preferences.notifications_enabled ? 'translate-x-6' : ''
                    }`}
                  />
                </button>
              </div>

              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Volume2 className="w-5 h-5 text-cyan-400" />
                  <div>
                    <p className="text-white font-semibold">Som</p>
                    <p className="text-sm text-gray-400">Tocar som ao registrar venda</p>
                  </div>
                </div>
                <button
                  onClick={() => handleTogglePreference('sound_enabled', !preferences.sound_enabled)}
                  className={`w-12 h-6 rounded-full transition-colors relative ${
                    preferences.sound_enabled ? 'bg-cyan-500' : 'bg-gray-600'
                  }`}
                >
                  <div
                    className={`absolute top-1 left-1 w-4 h-4 bg-white rounded-full transition-transform ${
                      preferences.sound_enabled ? 'translate-x-6' : ''
                    }`}
                  />
                </button>
              </div>

              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Smartphone className="w-5 h-5 text-cyan-400" />
                  <div>
                    <p className="text-white font-semibold">Vibração</p>
                    <p className="text-sm text-gray-400">Vibrar ao registrar venda (mobile)</p>
                  </div>
                </div>
                <button
                  onClick={() => handleTogglePreference('vibration_enabled', !preferences.vibration_enabled)}
                  className={`w-12 h-6 rounded-full transition-colors relative ${
                    preferences.vibration_enabled ? 'bg-cyan-500' : 'bg-gray-600'
                  }`}
                >
                  <div
                    className={`absolute top-1 left-1 w-4 h-4 bg-white rounded-full transition-transform ${
                      preferences.vibration_enabled ? 'translate-x-6' : ''
                    }`}
                  />
                </button>
              </div>

              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Eye className="w-5 h-5 text-cyan-400" />
                  <div>
                    <p className="text-white font-semibold">Animações</p>
                    <p className="text-sm text-gray-400">Exibir animações na notificação</p>
                  </div>
                </div>
                <button
                  onClick={() => handleTogglePreference('animations_enabled', !preferences.animations_enabled)}
                  className={`w-12 h-6 rounded-full transition-colors relative ${
                    preferences.animations_enabled ? 'bg-cyan-500' : 'bg-gray-600'
                  }`}
                >
                  <div
                    className={`absolute top-1 left-1 w-4 h-4 bg-white rounded-full transition-transform ${
                      preferences.animations_enabled ? 'translate-x-6' : ''
                    }`}
                  />
                </button>
              </div>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          <div className="bg-gradient-to-br from-amber-500/20 to-orange-500/20 border border-amber-500/30 rounded-2xl p-5">
            <div className="flex items-center gap-3 mb-2">
              <DollarSign className="w-6 h-6 text-amber-400" />
              <p className="text-sm text-white/80">Comissão Acumulada</p>
            </div>
            <p className="text-2xl font-bold text-white">{formatCurrencyFull(totalCommission)}</p>
          </div>

          <div className="bg-gradient-to-br from-cyan-500/20 to-blue-500/20 border border-cyan-500/30 rounded-2xl p-5">
            <div className="flex items-center gap-3 mb-2">
              <TrendingUp className="w-6 h-6 text-cyan-400" />
              <p className="text-sm text-white/80">Percentual Atual</p>
            </div>
            <p className="text-2xl font-bold text-white">{formatPercentage(currentCommissionPct)}</p>
          </div>

          <div className="bg-gradient-to-br from-purple-500/20 to-pink-500/20 border border-purple-500/30 rounded-2xl p-5">
            <div className="flex items-center gap-3 mb-2">
              <CheckCircle2 className="w-6 h-6 text-purple-400" />
              <p className="text-sm text-white/80">Indicador PA</p>
            </div>
            <p className={`text-2xl font-bold ${paIndicator ? 'text-green-400' : 'text-gray-500'}`}>
              {paIndicator ? 'Ativado' : 'Inativo'}
            </p>
          </div>

          <div className="bg-gradient-to-br from-green-500/20 to-emerald-500/20 border border-green-500/30 rounded-2xl p-5">
            <div className="flex items-center gap-3 mb-2">
              <CheckCircle2 className="w-6 h-6 text-green-400" />
              <p className="text-sm text-white/80">Indicador VA</p>
            </div>
            <p className={`text-2xl font-bold ${vaIndicator ? 'text-green-400' : 'text-gray-500'}`}>
              {vaIndicator ? 'Ativado' : 'Inativo'}
            </p>
          </div>
        </div>

        {currentCycle && (
          <div className="bg-gradient-to-br from-gray-800 to-gray-900 border border-cyan-500/30 rounded-2xl p-6 mb-6">
            <div className="flex justify-between items-center mb-3">
              <p className="text-white font-semibold">Progresso da Meta</p>
              <p className="text-cyan-400 font-bold">{metaPercent.toFixed(1)}%</p>
            </div>
            <div className="h-3 bg-black/30 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-cyan-500 to-blue-600 rounded-full transition-all duration-500"
                style={{ width: `${Math.min(metaPercent, 100)}%` }}
              />
            </div>
            {metaBatida && (
              <p className="text-sm text-green-400 mt-2">🎉 Meta batida! Indicadores PA/VA ativos</p>
            )}
          </div>
        )}

        <div className="bg-gradient-to-br from-gray-800 to-gray-900 border border-cyan-500/30 rounded-2xl p-6 mb-6">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-bold text-white">Histórico de Vendas</h2>
            <div className="flex gap-2">
              <button
                onClick={exportToCSV}
                className="px-4 py-2 bg-green-600 hover:bg-green-700 text-white text-sm font-semibold rounded-lg transition-colors flex items-center gap-2"
              >
                <Download className="w-4 h-4" />
                CSV
              </button>
              <button
                onClick={exportToJSON}
                className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold rounded-lg transition-colors flex items-center gap-2"
              >
                <Download className="w-4 h-4" />
                JSON
              </button>
            </div>
          </div>

          {commissions.length === 0 ? (
            <div className="text-center py-12">
              <DollarSign className="w-16 h-16 text-gray-600 mx-auto mb-4" />
              <p className="text-gray-400">Nenhuma comissão registrada neste ciclo</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-gray-700">
                    <th className="text-left py-3 px-4 text-gray-400 font-semibold">Data</th>
                    <th className="text-right py-3 px-4 text-gray-400 font-semibold">Venda</th>
                    <th className="text-right py-3 px-4 text-gray-400 font-semibold">%</th>
                    <th className="text-right py-3 px-4 text-gray-400 font-semibold">Comissão</th>
                    <th className="text-center py-3 px-4 text-gray-400 font-semibold">PA</th>
                    <th className="text-center py-3 px-4 text-gray-400 font-semibold">VA</th>
                  </tr>
                </thead>
                <tbody>
                  {commissions.map((commission) => (
                    <tr key={commission.id} className="border-b border-gray-800 hover:bg-gray-800/50 transition-colors">
                      <td className="py-3 px-4 text-white">
                        {new Date(commission.created_at).toLocaleDateString('pt-BR')}
                      </td>
                      <td className="py-3 px-4 text-white text-right">
                        {formatCurrencyFull(commission.sale_value)}
                      </td>
                      <td className="py-3 px-4 text-cyan-400 text-right">
                        {formatPercentage(commission.commission_pct)}
                      </td>
                      <td className="py-3 px-4 text-green-400 font-semibold text-right">
                        {formatCurrencyFull(commission.commission_value)}
                      </td>
                      <td className="py-3 px-4 text-center">
                        {commission.pa_indicator ? (
                          <CheckCircle2 className="w-4 h-4 text-green-400 mx-auto" />
                        ) : (
                          <XCircle className="w-4 h-4 text-gray-600 mx-auto" />
                        )}
                      </td>
                      <td className="py-3 px-4 text-center">
                        {commission.va_indicator ? (
                          <CheckCircle2 className="w-4 h-4 text-green-400 mx-auto" />
                        ) : (
                          <XCircle className="w-4 h-4 text-gray-600 mx-auto" />
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
