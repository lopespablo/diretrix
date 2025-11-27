import { useState, useEffect } from 'react';
import { X, Calendar, AlertCircle, CheckCircle, Edit2, Undo2 } from 'lucide-react';

interface EditMetaPeriodModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentStart: string;
  currentEnd: string;
  currentMeta: number;
  vendedorId: string;
  cycleId: string;
  onSave: (newStart: string, newEnd: string, reason: string) => Promise<void>;
}

export default function EditMetaPeriodModal({
  isOpen,
  onClose,
  currentStart,
  currentEnd,
  currentMeta,
  vendedorId,
  cycleId,
  onSave,
}: EditMetaPeriodModalProps) {
  const [newStart, setNewStart] = useState(currentStart);
  const [newEnd, setNewEnd] = useState(currentEnd);
  const [reason, setReason] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [showPreview, setShowPreview] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setNewStart(currentStart);
      setNewEnd(currentEnd);
      setReason('');
      setError('');
      setShowPreview(false);
    }
  }, [isOpen, currentStart, currentEnd]);

  const calculateDays = (start: string, end: string): number => {
    const startDate = new Date(start + 'T00:00:00');
    const endDate = new Date(end + 'T00:00:00');
    const diffTime = endDate.getTime() - startDate.getTime();
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;
  };

  const calculateRemainingDays = (end: string): number => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const endDate = new Date(end + 'T00:00:00');
    const diffTime = endDate.getTime() - today.getTime();
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  };

  const validate = (): boolean => {
    setError('');

    if (!newStart || !newEnd) {
      setError('Preencha as datas de início e fim');
      return false;
    }

    const startDate = new Date(newStart);
    const endDate = new Date(newEnd);

    if (startDate >= endDate) {
      setError('A data de início deve ser anterior à data de fim');
      return false;
    }

    if (!reason.trim()) {
      setError('Informe o motivo da alteração');
      return false;
    }

    if (reason.trim().length < 5) {
      setError('O motivo deve ter pelo menos 5 caracteres');
      return false;
    }

    return true;
  };

  const handlePreview = () => {
    if (!validate()) return;
    setShowPreview(true);
  };

  const handleConfirm = async () => {
    if (!validate()) return;

    const remainingDays = calculateRemainingDays(newEnd);

    if (remainingDays <= 0) {
      const confirmed = confirm(
        'ATENÇÃO: Com estas datas, você terá 0 dias restantes ou a meta já estará vencida. Deseja realmente continuar?'
      );
      if (!confirmed) return;
    }

    try {
      setSaving(true);
      await onSave(newStart, newEnd, reason.trim());
      onClose();
    } catch (err) {
      console.error('Erro ao salvar período:', err);
      setError('Erro ao salvar. Tente novamente.');
    } finally {
      setSaving(false);
    }
  };

  if (!isOpen) return null;

  const currentDays = calculateDays(currentStart, currentEnd);
  const newDays = calculateDays(newStart, newEnd);
  const newRemainingDays = calculateRemainingDays(newEnd);
  const newVDCota = newRemainingDays > 0 ? currentMeta / newRemainingDays : 0;

  const hasChanges = newStart !== currentStart || newEnd !== currentEnd;

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-gradient-to-br from-gray-800 to-gray-900 rounded-2xl border-2 border-cyan-500/50 p-6 sm:p-8 max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 sm:w-12 sm:h-12 bg-gradient-to-br from-cyan-500 to-blue-600 rounded-xl flex items-center justify-center">
              <Edit2 className="w-5 h-5 sm:w-6 sm:h-6 text-white" />
            </div>
            <div>
              <h2 className="text-responsive-2xl font-bold text-white">Editar Período da Meta</h2>
              <p className="text-responsive-sm text-cyan-300">Ajuste as datas do ciclo atual</p>
            </div>
          </div>
          <button
            onClick={onClose}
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

        {!showPreview ? (
          <div className="space-y-6">
            <div className="bg-blue-500/10 border border-blue-500/30 rounded-xl p-4">
              <h3 className="text-sm font-semibold text-blue-300 mb-2 flex items-center gap-2">
                <Calendar className="w-4 h-4" />
                Período Atual
              </h3>
              <p className="text-white">
                {new Date(currentStart + 'T00:00:00').toLocaleDateString('pt-BR')} até{' '}
                {new Date(currentEnd + 'T00:00:00').toLocaleDateString('pt-BR')}
              </p>
              <p className="text-gray-400 text-sm mt-1">{currentDays} dias totais</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-responsive-sm font-semibold text-cyan-300 mb-2">
                  Nova Data de Início *
                </label>
                <input
                  type="date"
                  value={newStart}
                  onChange={(e) => setNewStart(e.target.value)}
                  className="w-full px-4 py-3 bg-black/30 border border-cyan-500/30 rounded-xl text-white focus:outline-none focus:border-cyan-400 focus:ring-2 focus:ring-cyan-400/30"
                />
              </div>

              <div>
                <label className="block text-responsive-sm font-semibold text-cyan-300 mb-2">
                  Nova Data de Fim *
                </label>
                <input
                  type="date"
                  value={newEnd}
                  onChange={(e) => setNewEnd(e.target.value)}
                  className="w-full px-4 py-3 bg-black/30 border border-cyan-500/30 rounded-xl text-white focus:outline-none focus:border-cyan-400 focus:ring-2 focus:ring-cyan-400/30"
                />
              </div>
            </div>

            <div>
              <label className="block text-responsive-sm font-semibold text-cyan-300 mb-2">
                Motivo da Alteração *
              </label>
              <input
                type="text"
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                placeholder="Ex: Correção de erro na configuração inicial"
                maxLength={100}
                className="w-full px-4 py-3 bg-black/30 border border-cyan-500/30 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:border-cyan-400 focus:ring-2 focus:ring-cyan-400/30"
              />
              <p className="text-xs text-gray-400 mt-1">Mínimo 5 caracteres</p>
            </div>

            {hasChanges && newStart && newEnd && (
              <div className="bg-yellow-500/10 border border-yellow-500/30 rounded-xl p-4">
                <h3 className="text-sm font-semibold text-yellow-300 mb-2">Resumo das Alterações</h3>
                <div className="space-y-1 text-sm text-gray-300">
                  <p>• Dias totais: {currentDays} → {newDays} dias</p>
                  <p>• Dias restantes: {newRemainingDays} dias</p>
                  <p>• Nova VD Cota: R$ {newVDCota.toFixed(2)}/dia</p>
                </div>
                {newRemainingDays <= 0 && (
                  <p className="text-red-400 text-sm mt-2 font-semibold">⚠️ Atenção: Meta já vencida ou sem dias restantes!</p>
                )}
              </div>
            )}

            <div className="flex gap-3 pt-4">
              <button
                onClick={onClose}
                disabled={saving}
                className="flex-1 py-3 bg-gray-700 hover:bg-gray-600 text-white font-bold rounded-xl transition-colors disabled:opacity-50"
              >
                Cancelar
              </button>
              <button
                onClick={handlePreview}
                disabled={saving || !hasChanges}
                className="flex-1 py-3 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-600 hover:to-blue-700 text-white font-bold rounded-xl shadow-lg transition-all disabled:opacity-50"
              >
                Continuar
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-6">
            <div className="bg-green-500/10 border-2 border-green-500/50 rounded-xl p-6">
              <div className="flex items-center gap-3 mb-4">
                <CheckCircle className="w-6 h-6 text-green-400" />
                <h3 className="text-lg font-bold text-green-300">Confirmar Alteração</h3>
              </div>

              <div className="space-y-4">
                <div>
                  <p className="text-sm text-gray-400 mb-1">Período Anterior:</p>
                  <p className="text-white">
                    {new Date(currentStart + 'T00:00:00').toLocaleDateString('pt-BR')} até{' '}
                    {new Date(currentEnd + 'T00:00:00').toLocaleDateString('pt-BR')} ({currentDays} dias)
                  </p>
                </div>

                <div>
                  <p className="text-sm text-gray-400 mb-1">Novo Período:</p>
                  <p className="text-white font-semibold">
                    {new Date(newStart + 'T00:00:00').toLocaleDateString('pt-BR')} até{' '}
                    {new Date(newEnd + 'T00:00:00').toLocaleDateString('pt-BR')} ({newDays} dias)
                  </p>
                </div>

                <div>
                  <p className="text-sm text-gray-400 mb-1">Motivo:</p>
                  <p className="text-white italic">"{reason}"</p>
                </div>

                <div className="bg-blue-500/10 border border-blue-500/30 rounded-lg p-4 mt-4">
                  <h4 className="text-sm font-semibold text-blue-300 mb-2">Novos Cálculos:</h4>
                  <div className="space-y-1 text-sm text-gray-300">
                    <p>• Dias restantes: {newRemainingDays} dias</p>
                    <p>• VD Cota: R$ {newVDCota.toFixed(2)}/dia</p>
                    <p>• Meta: R$ {currentMeta.toFixed(2)}</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => setShowPreview(false)}
                disabled={saving}
                className="flex-1 py-3 bg-gray-700 hover:bg-gray-600 text-white font-bold rounded-xl transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
              >
                <Undo2 className="w-4 h-4" />
                Voltar
              </button>
              <button
                onClick={handleConfirm}
                disabled={saving}
                className="flex-1 py-3 bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 text-white font-bold rounded-xl shadow-lg transition-all disabled:opacity-50"
              >
                {saving ? 'Salvando...' : 'Confirmar Alteração'}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
