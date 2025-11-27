import { useState, useEffect } from 'react';
import { TrendingUp, DollarSign, Target, Users, Package, Calculator, CheckCircle, XCircle, Lock, Calendar } from 'lucide-react';
import { usePrometAuth } from '../../hooks/usePrometAuth';
import { getActivePeriod, getSellerAccumulated, simulateCommission } from '../../lib/promet';
import type { CommissionCalculation, PeriodQuota } from '../../lib/promet';

export default function PrometDashboard() {
  const { user } = usePrometAuth();
  const [period, setPeriod] = useState<PeriodQuota | null>(null);
  const [accumulated, setAccumulated] = useState<CommissionCalculation | null>(null);
  const [loading, setLoading] = useState(true);
  const [showSimulator, setShowSimulator] = useState(false);
  const [simulatedResult, setSimulatedResult] = useState<CommissionCalculation | null>(null);

  const [simulatorData, setSimulatorData] = useState({
    amount: '',
    pieces: '',
    attendances: ''
  });

  useEffect(() => {
    loadData();
  }, [user]);

  async function loadData() {
    if (!user?.profile.seller_id) return;

    try {
      const activePeriod = await getActivePeriod();
      if (!activePeriod) {
        setLoading(false);
        return;
      }

      setPeriod(activePeriod);
      const acc = await getSellerAccumulated(user.profile.seller_id, activePeriod.id);
      setAccumulated(acc);
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  }

  function handleSimulate() {
    if (!accumulated) return;

    const result = simulateCommission(
      accumulated,
      Number(simulatorData.amount) || 0,
      Number(simulatorData.pieces) || 0,
      Number(simulatorData.attendances) || 0
    );

    setSimulatedResult(result);
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-cyan-600 mx-auto mb-4"></div>
          <p className="text-slate-600">Carregando seus dados...</p>
        </div>
      </div>
    );
  }

  if (!period) {
    return (
      <div className="flex items-center justify-center h-screen p-6">
        <div className="text-center max-w-md">
          <Calendar className="w-16 h-16 text-slate-300 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-slate-900 mb-2">Nenhum período ativo</h2>
          <p className="text-slate-600">
            Não há período de comissionamento ativo no momento. Entre em contato com o administrador.
          </p>
        </div>
      </div>
    );
  }

  if (!accumulated) {
    return (
      <div className="flex items-center justify-center h-screen p-6">
        <div className="text-center max-w-md">
          <Target className="w-16 h-16 text-slate-300 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-slate-900 mb-2">Bem-vindo!</h2>
          <p className="text-slate-600">
            Seus dados de vendas ainda não foram lançados. Aguarde o primeiro fechamento.
          </p>
        </div>
      </div>
    );
  }

  const progress = (accumulated.accumulated_amount / accumulated.quota_amount) * 100;
  const daysLeft = Math.ceil((new Date(period.period_end).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24));

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 pb-20">
      <div className="bg-gradient-to-r from-cyan-600 to-blue-700 text-white p-6 shadow-lg">
        <div className="max-w-7xl mx-auto">
          <h1 className="text-2xl font-bold mb-1">Dashboard PROMET</h1>
          <p className="text-cyan-100">
            Período: {new Date(period.period_start).toLocaleDateString('pt-BR')} até{' '}
            {new Date(period.period_end).toLocaleDateString('pt-BR')}
            {daysLeft > 0 && <span className="ml-2">({daysLeft} dias restantes)</span>}
          </p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 py-8 space-y-6">
        <div className="bg-white rounded-xl shadow-lg p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-slate-900">Progresso da Meta</h2>
            <span className="text-2xl font-bold text-cyan-600">{progress.toFixed(1)}%</span>
          </div>
          <div className="relative h-6 bg-slate-200 rounded-full overflow-hidden">
            <div
              className={`absolute h-full transition-all duration-500 rounded-full ${
                accumulated.quota_met ? 'bg-gradient-to-r from-green-500 to-emerald-500' : 'bg-gradient-to-r from-cyan-500 to-blue-600'
              }`}
              style={{ width: `${Math.min(progress, 100)}%` }}
            />
          </div>
          <div className="flex justify-between mt-2 text-sm">
            <span className="text-slate-600">
              R$ {accumulated.accumulated_amount.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
            </span>
            <span className="text-slate-600">
              Meta: R$ {accumulated.quota_amount.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
            </span>
          </div>
          {!accumulated.quota_met && (
            <p className="mt-2 text-sm text-amber-600 font-medium">
              Faltam R$ {accumulated.amount_needed.toLocaleString('pt-BR', { minimumFractionDigits: 2 })} para bater a meta
            </p>
          )}
          {accumulated.quota_met && (
            <p className="mt-2 text-sm text-green-600 font-medium flex items-center gap-2">
              <CheckCircle className="w-4 h-4" />
              Meta batida! Bônus liberados 🎉
            </p>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="bg-white rounded-xl shadow-lg p-6">
            <div className="flex items-center gap-3 mb-2">
              <div className="p-3 bg-green-100 rounded-lg">
                <DollarSign className="w-6 h-6 text-green-600" />
              </div>
              <div>
                <p className="text-sm text-slate-600">Valor Acumulado</p>
                <p className="text-2xl font-bold text-slate-900">
                  R$ {accumulated.accumulated_amount.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                </p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-lg p-6">
            <div className="flex items-center gap-3 mb-2">
              <div className={`p-3 rounded-lg ${accumulated.pa_met ? 'bg-green-100' : 'bg-red-100'}`}>
                <Package className={`w-6 h-6 ${accumulated.pa_met ? 'text-green-600' : 'text-red-600'}`} />
              </div>
              <div>
                <p className="text-sm text-slate-600">PA (Peças/Atend)</p>
                <div className="flex items-center gap-2">
                  <p className="text-2xl font-bold text-slate-900">{accumulated.pa.toFixed(2)}</p>
                  {accumulated.pa_met ? (
                    <CheckCircle className="w-5 h-5 text-green-600" />
                  ) : (
                    <XCircle className="w-5 h-5 text-red-600" />
                  )}
                </div>
                <p className="text-xs text-slate-500">Mín: {accumulated.pa_threshold}</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-lg p-6">
            <div className="flex items-center gap-3 mb-2">
              <div className={`p-3 rounded-lg ${accumulated.va_met ? 'bg-green-100' : 'bg-red-100'}`}>
                <TrendingUp className={`w-6 h-6 ${accumulated.va_met ? 'text-green-600' : 'text-red-600'}`} />
              </div>
              <div>
                <p className="text-sm text-slate-600">VA (Valor/Atend)</p>
                <div className="flex items-center gap-2">
                  <p className="text-2xl font-bold text-slate-900">R$ {accumulated.va.toFixed(2)}</p>
                  {accumulated.va_met ? (
                    <CheckCircle className="w-5 h-5 text-green-600" />
                  ) : (
                    <XCircle className="w-5 h-5 text-red-600" />
                  )}
                </div>
                <p className="text-xs text-slate-500">Mín: R$ {accumulated.va_threshold}</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-lg p-6">
            <div className="flex items-center gap-3 mb-2">
              <div className="p-3 bg-cyan-100 rounded-lg">
                <Users className="w-6 h-6 text-cyan-600" />
              </div>
              <div>
                <p className="text-sm text-slate-600">Atendimentos</p>
                <p className="text-2xl font-bold text-slate-900">{accumulated.successful_attendances}</p>
                <p className="text-xs text-slate-500">{accumulated.accumulated_pieces} peças</p>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-gradient-to-br from-cyan-600 to-blue-700 rounded-xl shadow-lg p-6 text-white">
          <h2 className="text-xl font-bold mb-4">Sua Comissão</h2>
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-cyan-100">Comissão Base:</span>
              <span className="font-semibold">{accumulated.commission_base_pct}%</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-cyan-100 flex items-center gap-2">
                Bônus PA:
                {!accumulated.quota_met && <Lock className="w-4 h-4" />}
              </span>
              <span className="font-semibold">
                {accumulated.quota_met && accumulated.pa_met ? '+0,25%' : '-'}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-cyan-100 flex items-center gap-2">
                Bônus VA:
                {!accumulated.quota_met && <Lock className="w-4 h-4" />}
              </span>
              <span className="font-semibold">
                {accumulated.quota_met && accumulated.va_met ? '+0,25%' : '-'}
              </span>
            </div>
            <div className="border-t border-cyan-400 pt-3 mt-3">
              <div className="flex items-center justify-between text-lg">
                <span className="font-semibold">Total:</span>
                <span className="font-bold">{accumulated.commission_pct}%</span>
              </div>
              <div className="flex items-center justify-between mt-2">
                <span className="text-cyan-100">Valor da Comissão:</span>
                <span className="text-2xl font-bold">
                  R$ {accumulated.commission_amount.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                </span>
              </div>
            </div>
          </div>
        </div>

        {!accumulated.quota_met && (
          <div className="bg-amber-50 border border-amber-200 rounded-xl p-6">
            <h3 className="font-semibold text-amber-900 mb-2 flex items-center gap-2">
              <Lock className="w-5 h-5" />
              Como funcionam os bônus?
            </h3>
            <ul className="text-sm text-amber-800 space-y-1">
              <li>• Bônus PA e VA só são pagos se você <strong>bater a meta</strong></li>
              <li>• Meta atual: R$ {accumulated.quota_amount.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</li>
              <li>• Faltam: R$ {accumulated.amount_needed.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</li>
              <li>• PA mínimo: {accumulated.pa_threshold} (seu PA: {accumulated.pa.toFixed(2)})</li>
              <li>• VA mínimo: R$ {accumulated.va_threshold} (seu VA: R$ {accumulated.va.toFixed(2)})</li>
            </ul>
          </div>
        )}

        <div className="bg-white rounded-xl shadow-lg p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-slate-900 flex items-center gap-2">
              <Calculator className="w-5 h-5 text-cyan-600" />
              Simulador de Vendas
            </h2>
            <button
              onClick={() => setShowSimulator(!showSimulator)}
              className="text-sm text-cyan-600 hover:text-cyan-700 font-medium"
            >
              {showSimulator ? 'Fechar' : 'Abrir Simulador'}
            </button>
          </div>

          {showSimulator && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">Valor (R$)</label>
                  <input
                    type="number"
                    step="0.01"
                    value={simulatorData.amount}
                    onChange={(e) => setSimulatorData({ ...simulatorData, amount: e.target.value })}
                    className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-cyan-500"
                    placeholder="0.00"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">Peças</label>
                  <input
                    type="number"
                    value={simulatorData.pieces}
                    onChange={(e) => setSimulatorData({ ...simulatorData, pieces: e.target.value })}
                    className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-cyan-500"
                    placeholder="0"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">Atendimentos</label>
                  <input
                    type="number"
                    value={simulatorData.attendances}
                    onChange={(e) => setSimulatorData({ ...simulatorData, attendances: e.target.value })}
                    className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-cyan-500"
                    placeholder="0"
                  />
                </div>
              </div>

              <button
                onClick={handleSimulate}
                className="w-full px-4 py-2 bg-cyan-600 text-white rounded-lg hover:bg-cyan-700 transition-colors"
              >
                Simular
              </button>

              {simulatedResult && (
                <div className="mt-4 p-4 bg-blue-50 border border-blue-200 rounded-lg">
                  <h3 className="font-semibold text-blue-900 mb-3">Resultado da Simulação</h3>
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <p className="text-blue-700 mb-1">Antes:</p>
                      <p className="font-semibold text-blue-900">
                        R$ {accumulated.accumulated_amount.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                      </p>
                      <p className="text-blue-700">Comissão: {accumulated.commission_pct}%</p>
                    </div>
                    <div>
                      <p className="text-blue-700 mb-1">Depois:</p>
                      <p className="font-semibold text-blue-900">
                        R$ {simulatedResult.accumulated_amount.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                      </p>
                      <p className="text-blue-700">Comissão: {simulatedResult.commission_pct}%</p>
                    </div>
                  </div>
                  {simulatedResult.quota_met !== accumulated.quota_met && (
                    <p className="mt-3 text-green-700 font-medium">
                      🎉 Esta venda liberaria os bônus!
                    </p>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
