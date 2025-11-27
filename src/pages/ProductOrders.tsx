import { useState } from 'react';
import { Plus, Trash2, Search, Phone, Package, Edit2 } from 'lucide-react';

interface ProductOrder {
  id: string;
  clientName: string;
  product: string;
  details: string;
  phone: string;
  status: 'pending' | 'available' | 'delivered';
  date: string;
}

interface ProductOrdersProps {
  onNavigate: (page: string) => void;
}

const statusLabels = {
  pending: { label: 'Pendente', color: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/50' },
  available: { label: 'Disponível', color: 'bg-green-500/20 text-green-400 border-green-500/50' },
  delivered: { label: 'Entregue', color: 'bg-blue-500/20 text-blue-400 border-blue-500/50' },
};

export default function ProductOrders({ onNavigate }: ProductOrdersProps) {
  const [orders, setOrders] = useState<ProductOrder[]>([
    {
      id: '1',
      clientName: 'Ana Paula',
      product: 'Tênis Nike Air Max',
      details: 'Tamanho 38, Cor: Preto',
      phone: '11987654321',
      status: 'pending',
      date: '2025-10-05',
    },
    {
      id: '2',
      clientName: 'Carlos Eduardo',
      product: 'Jaqueta de Couro',
      details: 'Tamanho M, Cor: Marrom',
      phone: '11976543210',
      status: 'available',
      date: '2025-10-03',
    },
  ]);

  const [showModal, setShowModal] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [newOrder, setNewOrder] = useState<Omit<ProductOrder, 'id' | 'date'>>({
    clientName: '',
    product: '',
    details: '',
    phone: '',
    status: 'pending',
  });

  const handleAddOrder = () => {
    if (newOrder.clientName && newOrder.product && newOrder.phone) {
      setOrders([
        ...orders,
        {
          ...newOrder,
          id: Date.now().toString(),
          date: new Date().toISOString().split('T')[0],
        },
      ]);
      setNewOrder({ clientName: '', product: '', details: '', phone: '', status: 'pending' });
      setShowModal(false);
    }
  };

  const handleDeleteOrder = (id: string) => {
    setOrders(orders.filter(o => o.id !== id));
  };

  const handleChangeStatus = (id: string) => {
    setOrders(
      orders.map(order => {
        if (order.id === id) {
          const newStatus =
            order.status === 'pending'
              ? 'available'
              : order.status === 'available'
              ? 'delivered'
              : 'pending';
          return { ...order, status: newStatus };
        }
        return order;
      })
    );
  };

  const openWhatsApp = (phone: string, clientName: string, product: string) => {
    const message = encodeURIComponent(
      `Olá ${clientName}! Sobre o pedido: ${product}. Podemos conversar?`
    );
    window.open(`https://wa.me/55${phone.replace(/\D/g, '')}?text=${message}`, '_blank');
  };

  const filteredOrders = orders.filter(
    o =>
      o.clientName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      o.product.toLowerCase().includes(searchTerm.toLowerCase()) ||
      o.phone.includes(searchTerm)
  );

  const ordersByStatus = {
    pending: filteredOrders.filter(o => o.status === 'pending'),
    available: filteredOrders.filter(o => o.status === 'available'),
    delivered: filteredOrders.filter(o => o.status === 'delivered'),
  };

  return (
    <div className="min-h-screen pt-24 pb-12 px-4 sm:px-6 lg:px-8 bg-gradient-to-br from-gray-900 via-blue-900/20 to-gray-900">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8 flex flex-col md:flex-row md:items-center md:justify-between">
          <div>
            <h1 className="text-4xl font-bold text-white mb-2">
              Pedidos de <span className="text-blue-500">Produtos</span>
            </h1>
            <p className="text-gray-400">Gerencie pedidos de produtos indisponíveis</p>
          </div>

          <button
            onClick={() => setShowModal(true)}
            className="mt-4 md:mt-0 px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-semibold shadow-lg shadow-blue-500/50 transition-all flex items-center space-x-2"
          >
            <Plus size={20} />
            <span>Novo Pedido</span>
          </button>
        </div>

        <div className="mb-6 relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
          <input
            type="text"
            placeholder="Buscar por cliente, produto ou telefone..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-12 pr-4 py-4 bg-gray-800 border border-gray-700 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
          />
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          {Object.entries(ordersByStatus).map(([status, statusOrders]) => (
            <div key={status} className="space-y-4">
              <div className="flex items-center justify-between p-4 bg-gray-800 rounded-xl border border-gray-700">
                <h3 className="font-bold text-white">{statusLabels[status as keyof typeof statusLabels].label}</h3>
                <span className="px-3 py-1 bg-blue-500/20 text-blue-400 rounded-full text-sm font-semibold">
                  {statusOrders.length}
                </span>
              </div>

              {statusOrders.map((order) => (
                <div
                  key={order.id}
                  className="p-6 bg-gradient-to-br from-gray-800 to-gray-900 rounded-2xl border border-gray-700 hover:border-blue-500 transition-all"
                >
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex-1">
                      <h3 className="text-lg font-bold text-white mb-1">{order.clientName}</h3>
                      <p className="text-sm text-gray-400">{new Date(order.date).toLocaleDateString('pt-BR')}</p>
                    </div>
                    <button
                      onClick={() => handleDeleteOrder(order.id)}
                      className="p-2 bg-red-500/20 hover:bg-red-500/30 rounded-lg transition-colors"
                    >
                      <Trash2 size={16} className="text-red-400" />
                    </button>
                  </div>

                  <div className="space-y-3 mb-4">
                    <div className="flex items-start space-x-2">
                      <Package size={16} className="text-blue-400 flex-shrink-0 mt-0.5" />
                      <div>
                        <p className="text-white font-semibold">{order.product}</p>
                        <p className="text-sm text-gray-400">{order.details}</p>
                      </div>
                    </div>

                    <div className="flex items-center space-x-2 text-sm">
                      <Phone size={16} className="text-green-400" />
                      <span className="text-gray-300">{order.phone}</span>
                    </div>
                  </div>

                  <div className={`mb-3 px-3 py-2 rounded-lg border text-center text-sm font-semibold ${statusLabels[order.status].color}`}>
                    {statusLabels[order.status].label}
                  </div>

                  <div className="flex space-x-2">
                    <button
                      onClick={() => handleChangeStatus(order.id)}
                      className="flex-1 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-semibold transition-colors flex items-center justify-center space-x-1"
                    >
                      <Edit2 size={14} />
                      <span>Alterar Status</span>
                    </button>
                    <button
                      onClick={() => openWhatsApp(order.phone, order.clientName, order.product)}
                      className="px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg transition-colors"
                    >
                      <Phone size={16} />
                    </button>
                  </div>
                </div>
              ))}

              {statusOrders.length === 0 && (
                <div className="p-8 bg-gray-800/50 rounded-xl border border-gray-700 text-center">
                  <p className="text-gray-500 text-sm">Nenhum pedido neste status</p>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-gradient-to-br from-gray-800 to-gray-900 border-2 border-blue-500 rounded-2xl p-8 max-w-2xl w-full">
            <h2 className="text-2xl font-bold text-white mb-6">Novo Pedido</h2>

            <div className="space-y-4">
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">Nome do Cliente *</label>
                  <input
                    type="text"
                    value={newOrder.clientName}
                    onChange={(e) => setNewOrder({ ...newOrder, clientName: e.target.value })}
                    className="w-full px-4 py-3 bg-gray-700 border border-gray-600 rounded-xl text-white focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
                    placeholder="Nome do cliente"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">Telefone / WhatsApp *</label>
                  <input
                    type="tel"
                    value={newOrder.phone}
                    onChange={(e) => setNewOrder({ ...newOrder, phone: e.target.value })}
                    className="w-full px-4 py-3 bg-gray-700 border border-gray-600 rounded-xl text-white focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
                    placeholder="11987654321"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Produto Desejado *</label>
                <input
                  type="text"
                  value={newOrder.product}
                  onChange={(e) => setNewOrder({ ...newOrder, product: e.target.value })}
                  className="w-full px-4 py-3 bg-gray-700 border border-gray-600 rounded-xl text-white focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
                  placeholder="Ex: Tênis Nike Air Max"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Detalhes (Tamanho, Cor, Quantidade)</label>
                <textarea
                  value={newOrder.details}
                  onChange={(e) => setNewOrder({ ...newOrder, details: e.target.value })}
                  rows={3}
                  className="w-full px-4 py-3 bg-gray-700 border border-gray-600 rounded-xl text-white focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
                  placeholder="Ex: Tamanho 40, Cor: Preto, Quantidade: 1"
                />
              </div>

              <div className="flex space-x-4 pt-4">
                <button
                  onClick={() => setShowModal(false)}
                  className="flex-1 py-3 bg-gray-700 hover:bg-gray-600 text-white rounded-xl font-semibold transition-colors"
                >
                  Cancelar
                </button>
                <button
                  onClick={handleAddOrder}
                  className="flex-1 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-semibold transition-colors"
                >
                  Adicionar Pedido
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
