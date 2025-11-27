import { useState, useEffect } from 'react';
import { ArrowLeft, Search, Calendar, DollarSign, Edit2, CheckCircle, XCircle } from 'lucide-react';
import { storage, SaleRecord } from '../lib/storage';
import { formatCurrency } from '../lib/formatters';

interface SalesListProps {
  onNavigate: (page: string, data?: any) => void;
  vendedorId: string;
}

export default function SalesList({ onNavigate, vendedorId }: SalesListProps) {
  const [sales, setSales] = useState<SaleRecord[]>([]);
  const [filteredSales, setFilteredSales] = useState<SaleRecord[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterDate, setFilterDate] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadSales();
  }, []);

  useEffect(() => {
    filterSales();
  }, [sales, searchTerm, filterDate]);

  const loadSales = async () => {
    try {
      await storage.init();
      const salesData = await storage.getAllSales(vendedorId);
      const sorted = salesData.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
      setSales(sorted);
    } catch (error) {
      console.error('Erro ao carregar vendas:', error);
    } finally {
      setLoading(false);
    }
  };

  const filterSales = () => {
    let filtered = [...sales];

    if (searchTerm) {
      filtered = filtered.filter(sale =>
        sale.observacao.toLowerCase().includes(searchTerm.toLowerCase()) ||
        sale.valor.toString().includes(searchTerm)
      );
    }

    if (filterDate) {
      filtered = filtered.filter(sale => {
        const saleDate = new Date(sale.timestamp).toISOString().split('T')[0];
        return saleDate === filterDate;
      });
    }

    setFilteredSales(filtered);
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const totais = filteredSales.reduce(
    (acc, sale) => {
      acc.vitorias += sale.atd_com_venda;
      acc.derrotas += sale.derrotas;
      acc.valorTotal += sale.valor;
      acc.pecasTotal += sale.pecas;
      return acc;
    },
    { vitorias: 0, derrotas: 0, valorTotal: 0, pecasTotal: 0 }
  );

  const taxaConversao = totais.vitorias + totais.derrotas > 0
    ? (totais.vitorias / (totais.vitorias + totais.derrotas)) * 100
    : 0;

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-blue-900/20 to-gray-900 flex items-center justify-center px-4">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-cyan-400 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-white text-lg">Carregando vendas...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-blue-900/20 to-gray-900 pt-20 px-4 pb-32">
      <div className="max-w-6xl mx-auto">
        <div className="flex items-center space-x-3 mb-6">
          <button
            onClick={() => onNavigate('seller-home')}
            className="p-2 bg-gray-800 hover:bg-gray-700 rounded-lg transition-colors"
          >
            <ArrowLeft className="w-6 h-6 text-white" />
          </button>
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-white">Minhas Vendas</h1>
            <p className="text-sm text-gray-400">{sales.length} registros salvos</p>
          </div>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          <div className="bg-green-500/20 border border-green-500/50 rounded-xl p-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-green-400 text-sm">Vitórias</span>
              <CheckCircle className="w-5 h-5 text-green-400" />
            </div>
            <p className="text-2xl font-bold text-white">{totais.vitorias}</p>
          </div>

          <div className="bg-red-500/20 border border-red-500/50 rounded-xl p-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-red-400 text-sm">Derrotas</span>
              <XCircle className="w-5 h-5 text-red-400" />
            </div>
            <p className="text-2xl font-bold text-white">{totais.derrotas}</p>
          </div>

          <div className="bg-cyan-500/20 border border-cyan-500/50 rounded-xl p-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-cyan-400 text-sm">Valor Total</span>
              <DollarSign className="w-5 h-5 text-cyan-400" />
            </div>
            <p className="text-2xl font-bold text-white">R$ {formatCurrency(totais.valorTotal)}</p>
          </div>

          <div className="bg-purple-500/20 border border-purple-500/50 rounded-xl p-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-purple-400 text-sm">Taxa Conversão</span>
              <CheckCircle className="w-5 h-5 text-purple-400" />
            </div>
            <p className="text-2xl font-bold text-white">{taxaConversao.toFixed(1)}%</p>
          </div>
        </div>

        <div className="bg-gray-800/50 border border-cyan-500/30 rounded-xl p-4 mb-6">
          <div className="grid sm:grid-cols-2 gap-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Buscar por observação ou valor..."
                className="w-full pl-10 pr-4 py-3 bg-black/30 border border-cyan-500/30 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:border-cyan-400"
              />
            </div>

            <div className="relative">
              <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="date"
                value={filterDate}
                onChange={(e) => setFilterDate(e.target.value)}
                className="w-full pl-10 pr-4 py-3 bg-black/30 border border-cyan-500/30 rounded-xl text-white focus:outline-none focus:border-cyan-400"
              />
            </div>
          </div>

          {(searchTerm || filterDate) && (
            <button
              onClick={() => {
                setSearchTerm('');
                setFilterDate('');
              }}
              className="mt-3 text-sm text-cyan-400 hover:text-cyan-300"
            >
              Limpar filtros
            </button>
          )}
        </div>

        {filteredSales.length === 0 ? (
          <div className="bg-gray-800/50 border border-gray-700 rounded-xl p-12 text-center">
            <p className="text-gray-400 text-lg mb-2">Nenhuma venda encontrada</p>
            <p className="text-gray-500 text-sm">
              {sales.length === 0
                ? 'Registre sua primeira venda para começar!'
                : 'Tente ajustar os filtros de busca'}
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {filteredSales.map((sale) => (
              <div
                key={sale.id}
                className="bg-gray-800/50 border-2 border-cyan-500/30 hover:border-cyan-500/50 rounded-xl p-4 sm:p-5 hover:scale-[1.02] transition-all"
              >
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 bg-cyan-500/20 rounded-lg flex items-center justify-center">
                      <DollarSign className="w-6 h-6 text-cyan-400" />
                    </div>
                    <div>
                      <p className="font-bold text-lg text-cyan-400">
                        R$ {formatCurrency(sale.valor)}
                      </p>
                      <p className="text-gray-400 text-sm">{formatDate(sale.timestamp)}</p>
                    </div>
                  </div>

                  <button
                    onClick={() => onNavigate('edit-sale', { saleId: sale.id })}
                    className="p-2 bg-blue-500/20 hover:bg-blue-500/30 rounded-lg transition-colors"
                    title="Editar venda"
                  >
                    <Edit2 className="w-4 h-4 text-blue-400" />
                  </button>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mb-3">
                  <div className="bg-black/30 rounded-lg p-3">
                    <p className="text-gray-400 text-xs mb-1">Valor</p>
                    <p className="text-white font-bold">R$ {formatCurrency(sale.valor)}</p>
                  </div>

                  <div className="bg-black/30 rounded-lg p-3">
                    <p className="text-gray-400 text-xs mb-1">Peças</p>
                    <p className="text-white font-bold">{sale.pecas}</p>
                  </div>

                  <div className="bg-black/30 rounded-lg p-3 col-span-2 sm:col-span-1">
                    <p className="text-gray-400 text-xs mb-1">Ticket Médio</p>
                    <p className="text-white font-bold">
                      R$ {sale.pecas > 0 ? (sale.valor / sale.pecas).toFixed(2) : '0.00'}
                    </p>
                  </div>
                </div>

                {sale.observacao && (
                  <div className="bg-blue-500/10 border border-blue-500/30 rounded-lg p-3">
                    <p className="text-blue-300 text-sm">{sale.observacao}</p>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
