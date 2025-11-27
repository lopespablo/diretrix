import { useState, useEffect } from 'react';
import { TrendingUp, Save, AlertTriangle } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { addOrUpdateSale, getActivePeriod } from '../../lib/promet';
import type { Seller } from '../../lib/promet';
import { usePrometAuth } from '../../hooks/usePrometAuth';

export default function DailySales() {
  const { user } = usePrometAuth();
  const [sellers, setSellers] = useState<Seller[]>([]);
  const [loading, setLoading] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [existingSale, setExistingSale] = useState<any>(null);

  const [formData, setFormData] = useState({
    seller_id: '',
    sale_date: new Date().toISOString().split('T')[0],
    amount: '',
    pieces: '',
    successful_attendances: '',
    defeats: '',
    notes: ''
  });

  useEffect(() => {
    loadSellers();
  }, []);

  async function loadSellers() {
    try {
      const { data, error } = await supabase
        .from('sellers')
        .select('*')
        .eq('active', true)
        .order('name');

      if (error) throw error;
      setSellers(data || []);
    } catch (error) {
      console.error('Error loading sellers:', error);
    }
  }

  async function checkExisting() {
    if (!formData.seller_id || !formData.sale_date) return;

    try {
      const { data, error } = await supabase
        .from('seller_sales')
        .select('*')
        .eq('seller_id', formData.seller_id)
        .eq('sale_date', formData.sale_date)
        .maybeSingle();

      if (error && error.code !== 'PGRST116') throw error;

      if (data) {
        setExistingSale(data);
        setShowConfirm(true);
        return true;
      }

      return false;
    } catch (error) {
      console.error('Error checking existing sale:', error);
      return false;
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();

    if (!showConfirm) {
      const hasExisting = await checkExisting();
      if (hasExisting) return;
    }

    setLoading(true);

    try {
      const result = await addOrUpdateSale(
        {
          seller_id: formData.seller_id,
          sale_date: formData.sale_date,
          amount: Number(formData.amount),
          pieces: Number(formData.pieces),
          successful_attendances: Number(formData.successful_attendances),
          defeats: Number(formData.defeats),
          notes: formData.notes
        },
        user?.id || ''
      );

      if (!result.success) {
        alert('Erro ao salvar: ' + result.error);
        return;
      }

      alert('Fechamento salvo com sucesso!');
      setFormData({
        seller_id: '',
        sale_date: new Date().toISOString().split('T')[0],
        amount: '',
        pieces: '',
        successful_attendances: '',
        defeats: '',
        notes: ''
      });
      setShowConfirm(false);
      setExistingSale(null);
    } catch (error: any) {
      alert('Erro: ' + error.message);
    } finally {
      setLoading(false);
    }
  }

  const selectedSeller = sellers.find(s => s.id === formData.seller_id);

  return (
    <div className="max-w-4xl mx-auto p-6">
      <div className="flex items-center gap-3 mb-8">
        <TrendingUp className="w-8 h-8 text-cyan-600" />
        <h1 className="text-3xl font-bold text-slate-900">Lançar Fechamento</h1>
      </div>

      <div className="bg-white rounded-xl shadow-lg p-6">
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Vendedor *
              </label>
              <select
                value={formData.seller_id}
                onChange={(e) => {
                  setFormData({ ...formData, seller_id: e.target.value });
                  setShowConfirm(false);
                  setExistingSale(null);
                }}
                className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-cyan-500"
                required
              >
                <option value="">Selecione um vendedor</option>
                {sellers.map((seller) => (
                  <option key={seller.id} value={seller.id}>
                    {seller.name} {seller.code ? `(${seller.code})` : ''}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Data *
              </label>
              <input
                type="date"
                value={formData.sale_date}
                onChange={(e) => {
                  setFormData({ ...formData, sale_date: e.target.value });
                  setShowConfirm(false);
                  setExistingSale(null);
                }}
                className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-cyan-500"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Valor Vendido (R$) *
              </label>
              <input
                type="number"
                step="0.01"
                min="0"
                value={formData.amount}
                onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-cyan-500"
                placeholder="0.00"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Peças *
              </label>
              <input
                type="number"
                min="0"
                value={formData.pieces}
                onChange={(e) => setFormData({ ...formData, pieces: e.target.value })}
                className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-cyan-500"
                placeholder="0"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Atendimentos com Vitória *
              </label>
              <input
                type="number"
                min="0"
                value={formData.successful_attendances}
                onChange={(e) => setFormData({ ...formData, successful_attendances: e.target.value })}
                className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-cyan-500"
                placeholder="0"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Derrotas
              </label>
              <input
                type="number"
                min="0"
                value={formData.defeats}
                onChange={(e) => setFormData({ ...formData, defeats: e.target.value })}
                className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-cyan-500"
                placeholder="0"
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Observação
              </label>
              <textarea
                value={formData.notes}
                onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                rows={3}
                className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-cyan-500"
                placeholder="Observações adicionais..."
              />
            </div>
          </div>

          {showConfirm && existingSale && (
            <div className="p-4 bg-amber-50 border border-amber-200 rounded-lg">
              <div className="flex items-start gap-3">
                <AlertTriangle className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
                <div className="flex-1">
                  <h3 className="font-semibold text-amber-900 mb-2">
                    Já existe lançamento nesta data
                  </h3>
                  <div className="text-sm text-amber-800 space-y-1">
                    <p>Data: {new Date(existingSale.sale_date).toLocaleDateString('pt-BR')}</p>
                    <p>Valor: R$ {Number(existingSale.amount).toFixed(2)}</p>
                    <p>Peças: {existingSale.pieces}</p>
                    <p>Atendimentos: {existingSale.successful_attendances}</p>
                  </div>
                  <p className="mt-2 text-sm text-amber-800">
                    Confirmar irá <strong>substituir</strong> os valores anteriores.
                  </p>
                </div>
              </div>
            </div>
          )}

          <div className="flex gap-3 pt-4 border-t border-slate-200">
            <button
              type="submit"
              disabled={loading}
              className="flex items-center gap-2 px-6 py-3 bg-cyan-600 text-white rounded-lg hover:bg-cyan-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Save className="w-5 h-5" />
              {loading ? 'Salvando...' : showConfirm ? 'Confirmar Substituição' : 'Salvar Fechamento'}
            </button>

            {showConfirm && (
              <button
                type="button"
                onClick={() => {
                  setShowConfirm(false);
                  setExistingSale(null);
                }}
                className="px-6 py-3 bg-slate-200 text-slate-700 rounded-lg hover:bg-slate-300 transition-colors"
              >
                Cancelar
              </button>
            )}
          </div>
        </form>
      </div>

      <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
        <h3 className="font-semibold text-blue-900 mb-2">💡 Como funciona</h3>
        <ul className="text-sm text-blue-800 space-y-1">
          <li>• O fechamento será automaticamente adicionado ao acumulado do vendedor</li>
          <li>• Os indicadores PA e VA serão recalculados</li>
          <li>• A comissão será atualizada conforme as regras (meta + indicadores)</li>
          <li>• O vendedor receberá uma notificação (se configurado)</li>
        </ul>
      </div>
    </div>
  );
}
