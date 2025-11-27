import { useState } from 'react';
import { X, Calendar, Check, Download, AlertCircle } from 'lucide-react';
import { DateRange } from '../lib/storage';

interface FilterPanelProps {
  isOpen: boolean;
  onClose: () => void;
  onApplyFilter: (range: DateRange | null) => void;
  onExport: (format: 'csv' | 'json') => void;
  currentFilter: DateRange | null;
}

export default function FilterPanel({ isOpen, onClose, onApplyFilter, onExport, currentFilter }: FilterPanelProps) {
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [includeEndDay, setIncludeEndDay] = useState(true);

  if (!isOpen) return null;

  const getPresetRange = (preset: string): DateRange => {
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());

    switch (preset) {
      case 'today':
        return {
          start: today.toISOString(),
          end: today.toISOString(),
        };
      case 'yesterday': {
        const yesterday = new Date(today);
        yesterday.setDate(yesterday.getDate() - 1);
        return {
          start: yesterday.toISOString(),
          end: yesterday.toISOString(),
        };
      }
      case 'last7': {
        const last7 = new Date(today);
        last7.setDate(last7.getDate() - 6);
        return {
          start: last7.toISOString(),
          end: today.toISOString(),
        };
      }
      case 'last30': {
        const last30 = new Date(today);
        last30.setDate(last30.getDate() - 29);
        return {
          start: last30.toISOString(),
          end: today.toISOString(),
        };
      }
      case 'thisMonth': {
        const firstDay = new Date(now.getFullYear(), now.getMonth(), 1);
        return {
          start: firstDay.toISOString(),
          end: today.toISOString(),
        };
      }
      case 'lastMonth': {
        const firstDayLastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
        const lastDayLastMonth = new Date(now.getFullYear(), now.getMonth(), 0);
        return {
          start: firstDayLastMonth.toISOString(),
          end: lastDayLastMonth.toISOString(),
        };
      }
      default:
        return { start: today.toISOString(), end: today.toISOString() };
    }
  };

  const handlePreset = (preset: string) => {
    const range = getPresetRange(preset);
    onApplyFilter(range);
    onClose();
  };

  const handleCustomApply = () => {
    if (!startDate || !endDate) {
      alert('Por favor, selecione data de início e fim');
      return;
    }

    const start = new Date(startDate + 'T00:00:00');
    const end = new Date(endDate + (includeEndDay ? 'T23:59:59' : 'T00:00:00'));

    if (end < start) {
      alert('Data final deve ser posterior à data inicial');
      return;
    }

    const now = new Date();
    if (end > now) {
      alert('Data final não pode ser no futuro');
      return;
    }

    onApplyFilter({
      start: start.toISOString(),
      end: end.toISOString(),
    });
    onClose();
  };

  const handleClear = () => {
    onApplyFilter(null);
    setStartDate('');
    setEndDate('');
    onClose();
  };

  const presets = [
    { id: 'today', label: 'Hoje', icon: Calendar },
    { id: 'yesterday', label: 'Ontem', icon: Calendar },
    { id: 'last7', label: 'Últimos 7 dias', icon: Calendar },
    { id: 'last30', label: 'Últimos 30 dias', icon: Calendar },
    { id: 'thisMonth', label: 'Mês atual', icon: Calendar },
    { id: 'lastMonth', label: 'Mês anterior', icon: Calendar },
  ];

  return (
    <>
      <div
        className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50"
        onClick={onClose}
      />

      <div className="fixed right-0 top-0 bottom-0 w-full sm:w-96 bg-gradient-to-br from-gray-800 to-gray-900 border-l border-cyan-500/30 z-50 overflow-y-auto">
        <div className="sticky top-0 bg-gradient-to-r from-cyan-500 to-blue-600 p-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Calendar className="w-5 h-5 text-white" />
            <h2 className="text-lg font-bold text-white">Filtrar Período</h2>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-white/20 rounded-lg transition-colors"
          >
            <X className="w-5 h-5 text-white" />
          </button>
        </div>

        <div className="p-4 space-y-6">
          <div>
            <h3 className="text-sm font-semibold text-cyan-300 mb-3">Presets Rápidos</h3>
            <div className="space-y-2">
              {presets.map(preset => (
                <button
                  key={preset.id}
                  onClick={() => handlePreset(preset.id)}
                  className="w-full px-4 py-3 bg-gray-700/50 hover:bg-cyan-500/20 border border-gray-600 hover:border-cyan-500/50 rounded-lg transition-all text-left flex items-center gap-3"
                >
                  <preset.icon className="w-4 h-4 text-cyan-400" />
                  <span className="text-white font-medium">{preset.label}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="border-t border-gray-700 pt-6">
            <h3 className="text-sm font-semibold text-cyan-300 mb-3">Período Customizado</h3>

            <div className="space-y-4">
              <div>
                <label className="block text-sm text-gray-400 mb-2">Data Início</label>
                <input
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  max={new Date().toISOString().split('T')[0]}
                  className="w-full px-3 py-2 bg-black/30 border border-cyan-500/30 rounded-lg text-white focus:outline-none focus:border-cyan-400 focus:ring-2 focus:ring-cyan-400/30"
                />
              </div>

              <div>
                <label className="block text-sm text-gray-400 mb-2">Data Fim</label>
                <input
                  type="date"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  max={new Date().toISOString().split('T')[0]}
                  className="w-full px-3 py-2 bg-black/30 border border-cyan-500/30 rounded-lg text-white focus:outline-none focus:border-cyan-400 focus:ring-2 focus:ring-cyan-400/30"
                />
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => setIncludeEndDay(!includeEndDay)}
                  className={`w-5 h-5 rounded flex items-center justify-center border-2 transition-colors ${
                    includeEndDay
                      ? 'bg-cyan-500 border-cyan-500'
                      : 'bg-transparent border-gray-600'
                  }`}
                >
                  {includeEndDay && <Check className="w-3 h-3 text-white" />}
                </button>
                <label className="text-sm text-gray-300">Incluir dia final completo</label>
              </div>

              <button
                onClick={handleCustomApply}
                className="w-full py-3 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-600 hover:to-blue-700 text-white font-bold rounded-lg transition-all flex items-center justify-center gap-2"
              >
                <Check className="w-5 h-5" />
                Aplicar Filtro
              </button>
            </div>
          </div>

          {currentFilter && (
            <div className="border-t border-gray-700 pt-6">
              <div className="bg-yellow-500/10 border border-yellow-500/30 rounded-lg p-4 mb-4">
                <div className="flex items-start gap-2">
                  <AlertCircle className="w-5 h-5 text-yellow-400 flex-shrink-0 mt-0.5" />
                  <div>
                    <p className="text-yellow-300 font-semibold text-sm mb-1">Filtro Ativo</p>
                    <p className="text-gray-300 text-xs">
                      Dashboard exibindo apenas dados do período selecionado
                    </p>
                  </div>
                </div>
              </div>

              <h3 className="text-sm font-semibold text-cyan-300 mb-3">Exportar Período</h3>
              <div className="space-y-2">
                <button
                  onClick={() => onExport('csv')}
                  className="w-full px-4 py-3 bg-green-600 hover:bg-green-700 text-white font-semibold rounded-lg transition-colors flex items-center justify-center gap-2"
                >
                  <Download className="w-4 h-4" />
                  Exportar CSV
                </button>
                <button
                  onClick={() => onExport('json')}
                  className="w-full px-4 py-3 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg transition-colors flex items-center justify-center gap-2"
                >
                  <Download className="w-4 h-4" />
                  Exportar JSON
                </button>
              </div>

              <button
                onClick={handleClear}
                className="w-full mt-4 py-3 bg-red-600/20 hover:bg-red-600/30 border border-red-500/50 text-red-400 font-semibold rounded-lg transition-all"
              >
                Limpar Filtro
              </button>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
