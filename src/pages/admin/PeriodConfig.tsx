import { useState, useEffect } from 'react';
import { Calendar, Plus, Edit2, Check, X } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import type { PeriodQuota } from '../../lib/promet';

export default function PeriodConfig() {
  const [periods, setPeriods] = useState<PeriodQuota[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingPeriod, setEditingPeriod] = useState<PeriodQuota | null>(null);

  const [formData, setFormData] = useState({
    store_id: '',
    period_start: '',
    period_end: '',
    quota_amount: '',
    pa_threshold: '2.0',
    va_threshold: '120.0',
    commission_base_pct: '4.25',
    active: true
  });

  useEffect(() => {
    loadPeriods();
  }, []);

  async function loadPeriods() {
    try {
      const { data, error } = await supabase
        .from('period_quotas')
        .select('*')
        .order('period_start', { ascending: false });

      if (error) throw error;
      setPeriods(data || []);
    } catch (error) {
      console.error('Error loading periods:', error);
    } finally {
      setLoading(false);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);

    try {
      if (editingPeriod) {
        const { error } = await supabase
          .from('period_quotas')
          .update({
            store_id: formData.store_id || null,
            period_start: formData.period_start,
            period_end: formData.period_end,
            quota_amount: Number(formData.quota_amount),
            pa_threshold: Number(formData.pa_threshold),
            va_threshold: Number(formData.va_threshold),
            commission_base_pct: Number(formData.commission_base_pct),
            active: formData.active
          })
          .eq('id', editingPeriod.id);

        if (error) throw error;
      } else {
        const { error } = await supabase
          .from('period_quotas')
          .insert({
            store_id: formData.store_id || null,
            period_start: formData.period_start,
            period_end: formData.period_end,
            quota_amount: Number(formData.quota_amount),
            pa_threshold: Number(formData.pa_threshold),
            va_threshold: Number(formData.va_threshold),
            commission_base_pct: Number(formData.commission_base_pct),
            active: formData.active
          });

        if (error) throw error;
      }

      setShowForm(false);
      setEditingPeriod(null);
      setFormData({
        store_id: '',
        period_start: '',
        period_end: '',
        quota_amount: '',
        pa_threshold: '2.0',
        va_threshold: '120.0',
        commission_base_pct: '4.25',
        active: true
      });
      loadPeriods();
    } catch (error: any) {
      alert('Erro: ' + error.message);
    } finally {
      setLoading(false);
    }
  }

  function startEdit(period: PeriodQuota) {
    setEditingPeriod(period);
    setFormData({
      store_id: period.store_id || '',
      period_start: period.period_start,
      period_end: period.period_end,
      quota_amount: String(period.quota_amount),
      pa_threshold: String(period.pa_threshold),
      va_threshold: String(period.va_threshold),
      commission_base_pct: String(period.commission_base_pct),
      active: period.active
    });
    setShowForm(true);
  }

  async function toggleActive(period: PeriodQuota) {
    try {
      const { error } = await supabase
        .from('period_quotas')
        .update({ active: !period.active })
        .eq('id', period.id);

      if (error) throw error;
      loadPeriods();
    } catch (error) {
      console.error('Error toggling period:', error);
    }
  }

  if (loading && periods.length === 0) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-cyan-600 mx-auto mb-4"></div>
          <p className="text-slate-600">Carregando períodos...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto p-6">
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center gap-3">
          <Calendar className="w-8 h-8 text-cyan-600" />
          <h1 className="text-3xl font-bold text-slate-900">Configurar Períodos e Cotas</h1>
        </div>
        <button
          onClick={() => {
            setEditingPeriod(null);
            setFormData({
              store_id: '',
              period_start: '',
              period_end: '',
              quota_amount: '',
              pa_threshold: '2.0',
              va_threshold: '120.0',
              commission_base_pct: '4.25',
              active: true
            });
            setShowForm(true);
          }}
          className="flex items-center gap-2 px-4 py-2 bg-cyan-600 text-white rounded-lg hover:bg-cyan-700 transition-colors"
        >
          <Plus className="w-5 h-5" />
          Novo Período
        </button>
      </div>

      {showForm && (
        <div className="bg-white rounded-xl shadow-lg p-6 mb-6">
          <h2 className="text-xl font-bold text-slate-900 mb-4">
            {editingPeriod ? 'Editar Período' : 'Novo Período'}
          </h2>
          <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Loja (opcional)</label>
              <input
                type="text"
                value={formData.store_id}
                onChange={(e) => setFormData({ ...formData, store_id: e.target.value })}
                className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-cyan-500"
                placeholder="Deixe vazio para todas"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Comissão Base (%) *</label>
              <input
                type="number"
                step="0.01"
                value={formData.commission_base_pct}
                onChange={(e) => setFormData({ ...formData, commission_base_pct: e.target.value })}
                className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-cyan-500"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Data Início *</label>
              <input
                type="date"
                value={formData.period_start}
                onChange={(e) => setFormData({ ...formData, period_start: e.target.value })}
                className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-cyan-500"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Data Fim *</label>
              <input
                type="date"
                value={formData.period_end}
                onChange={(e) => setFormData({ ...formData, period_end: e.target.value })}
                className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-cyan-500"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Meta (R$) *</label>
              <input
                type="number"
                step="0.01"
                value={formData.quota_amount}
                onChange={(e) => setFormData({ ...formData, quota_amount: e.target.value })}
                className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-cyan-500"
                placeholder="45000.00"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">PA Mínimo *</label>
              <input
                type="number"
                step="0.001"
                value={formData.pa_threshold}
                onChange={(e) => setFormData({ ...formData, pa_threshold: e.target.value })}
                className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-cyan-500"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">VA Mínimo (R$) *</label>
              <input
                type="number"
                step="0.01"
                value={formData.va_threshold}
                onChange={(e) => setFormData({ ...formData, va_threshold: e.target.value })}
                className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-cyan-500"
                required
              />
            </div>

            <div className="flex items-center">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={formData.active}
                  onChange={(e) => setFormData({ ...formData, active: e.target.checked })}
                  className="w-5 h-5 text-cyan-600 rounded focus:ring-cyan-500"
                />
                <span className="text-sm font-medium text-slate-700">Período Ativo</span>
              </label>
            </div>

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
                  setEditingPeriod(null);
                }}
                className="px-6 py-2 bg-slate-200 text-slate-700 rounded-lg hover:bg-slate-300 transition-colors"
              >
                Cancelar
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="bg-white rounded-xl shadow-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-slate-50">
              <tr>
                <th className="text-left py-3 px-4 text-sm font-semibold text-slate-700">Período</th>
                <th className="text-left py-3 px-4 text-sm font-semibold text-slate-700">Meta</th>
                <th className="text-left py-3 px-4 text-sm font-semibold text-slate-700">PA Mín</th>
                <th className="text-left py-3 px-4 text-sm font-semibold text-slate-700">VA Mín</th>
                <th className="text-left py-3 px-4 text-sm font-semibold text-slate-700">Comissão Base</th>
                <th className="text-left py-3 px-4 text-sm font-semibold text-slate-700">Status</th>
                <th className="text-right py-3 px-4 text-sm font-semibold text-slate-700">Ações</th>
              </tr>
            </thead>
            <tbody>
              {periods.map((period) => (
                <tr key={period.id} className="border-b border-slate-100 hover:bg-slate-50">
                  <td className="py-3 px-4 text-sm text-slate-900">
                    {new Date(period.period_start).toLocaleDateString('pt-BR')} -{' '}
                    {new Date(period.period_end).toLocaleDateString('pt-BR')}
                  </td>
                  <td className="py-3 px-4 text-sm text-slate-900 font-semibold">
                    R$ {Number(period.quota_amount).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                  </td>
                  <td className="py-3 px-4 text-sm text-slate-600">{period.pa_threshold}</td>
                  <td className="py-3 px-4 text-sm text-slate-600">
                    R$ {Number(period.va_threshold).toFixed(2)}
                  </td>
                  <td className="py-3 px-4 text-sm text-slate-600">{period.commission_base_pct}%</td>
                  <td className="py-3 px-4">
                    <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                      period.active ? 'bg-green-100 text-green-800' : 'bg-slate-100 text-slate-800'
                    }`}>
                      {period.active ? 'Ativo' : 'Inativo'}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <button
                        onClick={() => startEdit(period)}
                        className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                        title="Editar"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => toggleActive(period)}
                        className={`p-2 rounded-lg transition-colors ${
                          period.active
                            ? 'text-red-600 hover:bg-red-50'
                            : 'text-green-600 hover:bg-green-50'
                        }`}
                        title={period.active ? 'Desativar' : 'Ativar'}
                      >
                        {period.active ? <X className="w-4 h-4" /> : <Check className="w-4 h-4" />}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {periods.length === 0 && (
            <div className="text-center py-12">
              <Calendar className="w-12 h-12 text-slate-300 mx-auto mb-4" />
              <p className="text-slate-600">Nenhum período configurado</p>
            </div>
          )}
        </div>
      </div>

      <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
        <h3 className="font-semibold text-blue-900 mb-2">💡 Como funciona</h3>
        <ul className="text-sm text-blue-800 space-y-1">
          <li>• <strong>Meta:</strong> Valor que o vendedor precisa atingir para liberar bônus</li>
          <li>• <strong>PA Mínimo:</strong> Peças por Atendimento mínimo para ganhar +0,25%</li>
          <li>• <strong>VA Mínimo:</strong> Valor por Atendimento mínimo para ganhar +0,25%</li>
          <li>• <strong>Bônus só é pago se a meta for batida!</strong></li>
        </ul>
      </div>
    </div>
  );
}
