import { useState } from 'react';
import { Package, Plus, Search, Phone, Calendar, MessageCircle, Trash2, Edit2, CheckCircle, X, Sparkles } from 'lucide-react';
import { ProductOrder } from '../types';

export default function ProductOrdersNew() {
  const [orders, setOrders] = useState<ProductOrder[]>([
    {
      id: '1',
      seller_id: 'demo',
      client_name: 'Ana Costa',
      client_phone: '21987654321',
      product_name: 'Vestido Floral',
      quantity: 2,
      expected_date: '2025-10-20',
      status: 'pending',
      notes: 'Cliente prefere cores claras',
      created_at: new Date().toISOString(),
    },
  ]);

  const [searchTerm, setSearchTerm] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editingOrder, setEditingOrder] = useState<ProductOrder | null>(null);
  const [formData, setFormData] = useState({
    client_name: '',
    client_phone: '',
    product_name: '',
    quantity: '1',
    expected_date: '',
    notes: '',
  });

  const statusConfig = {
    pending: { label: 'Pendente', color: 'from-yellow-500 to-orange-600', icon: Package },
    ready: { label: 'Pronto', color: 'from-blue-500 to-cyan-600', icon: CheckCircle },
    delivered: { label: 'Entregue', color: 'from-green-500 to-emerald-600', icon: CheckCircle },
    cancelled: { label: 'Cancelado', color: 'from-red-500 to-pink-600', icon: X },
  };

  const handleSave = () => {
    if (!formData.client_name || !formData.product_name) return;

    if (editingOrder) {
      setOrders(
        orders.map(o =>
          o.id === editingOrder.id
            ? { ...o, ...formData, quantity: Number(formData.quantity) }
            : o
        )
      );
    } else {
      const newOrder: ProductOrder = {
        id: Date.now().toString(),
        seller_id: 'demo',
        ...formData,
        quantity: Number(formData.quantity),
        status: 'pending',
        created_at: new Date().toISOString(),
      };
      setOrders([...orders, newOrder]);
    }

    resetForm();
  };

  const handleEdit = (order: ProductOrder) => {
    setEditingOrder(order);
    setFormData({
      client_name: order.client_name,
      client_phone: order.client_phone || '',
      product_name: order.product_name,
      quantity: order.quantity.toString(),
      expected_date: order.expected_date,
      notes: order.notes || '',
    });
    setShowForm(true);
  };

  const handleDelete = (id: string) => {
    if (confirm('Deseja realmente excluir este pedido?')) {
      setOrders(orders.filter(o => o.id !== id));
    }
  };

  const handleStatusChange = (id: string, newStatus: ProductOrder['status']) => {
    setOrders(orders.map(o => (o.id === id ? { ...o, status: newStatus } : o)));
  };

  const resetForm = () => {
    setFormData({
      client_name: '',
      client_phone: '',
      product_name: '',
      quantity: '1',
      expected_date: '',
      notes: '',
    });
    setEditingOrder(null);
    setShowForm(false);
  };

  const openWhatsApp = (phone: string, name: string, product: string) => {
    const formattedPhone = phone.replace(/\D/g, '');
    const message = encodeURIComponent(`Olá ${name}! Seu pedido de ${product} está sendo processado.`);
    window.open(`https://wa.me/55${formattedPhone}?text=${message}`, '_blank');
  };

  const filteredOrders = orders.filter(
    o =>
      o.client_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      o.product_name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric' });
  };

  const ordersByStatus = {
    pending: filteredOrders.filter(o => o.status === 'pending'),
    ready: filteredOrders.filter(o => o.status === 'ready'),
    delivered: filteredOrders.filter(o => o.status === 'delivered'),
    cancelled: filteredOrders.filter(o => o.status === 'cancelled'),
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-blue-900/20 to-gray-900 pt-20 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto py-8">
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center space-x-3">
            <div className="w-12 h-12 bg-gradient-to-br from-purple-500 to-pink-600 rounded-xl flex items-center justify-center shadow-lg">
              <Package className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-white flex items-center space-x-2">
                <span>Pedidos</span>
                <Sparkles className="w-5 h-5 text-purple-400 animate-pulse" />
              </h1>
              <p className="text-sm text-gray-400">{orders.length} pedidos cadastrados</p>
            </div>
          </div>

          <button
            onClick={() => setShowForm(true)}
            className="px-6 py-3 bg-gradient-to-r from-cyan-500 to-blue-600 text-white font-bold rounded-xl shadow-lg shadow-cyan-500/50 hover:shadow-cyan-500/70 hover:scale-105 transition-all duration-300 flex items-center space-x-2"
          >
            <Plus className="w-5 h-5" />
            <span>Novo Pedido</span>
          </button>
        </div>

        <div className="mb-6">
          <div className="relative">
            <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Buscar por cliente ou produto..."
              className="w-full pl-12 pr-4 py-4 bg-black/30 border border-cyan-500/30 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:border-cyan-400 focus:ring-2 focus:ring-cyan-400/30 transition-all"
            />
          </div>
        </div>

        <div className="grid md:grid-cols-2 xl:grid-cols-4 gap-6">
          {(Object.keys(ordersByStatus) as Array<keyof typeof ordersByStatus>).map((status) => (
            <div key={status} className="bg-gradient-to-br from-gray-800/50 to-gray-900/50 rounded-2xl border border-cyan-500/30 p-6 backdrop-blur-sm">
              <div className="flex items-center space-x-2 mb-4">
                <div className={`w-10 h-10 bg-gradient-to-br ${statusConfig[status].color} rounded-lg flex items-center justify-center`}>
                  {(() => {
                    const Icon = statusConfig[status].icon;
                    return <Icon className="w-5 h-5 text-white" />;
                  })()}
                </div>
                <div>
                  <h3 className="font-bold text-white">{statusConfig[status].label}</h3>
                  <p className="text-xs text-gray-400">{ordersByStatus[status].length} pedidos</p>
                </div>
              </div>

              <div className="space-y-3">
                {ordersByStatus[status].map((order) => (
                  <div
                    key={order.id}
                    className="group bg-black/30 rounded-xl p-4 border border-gray-700 hover:border-cyan-500/50 transition-all"
                  >
                    <div className="flex items-start justify-between mb-2">
                      <div>
                        <h4 className="text-white font-semibold text-sm">{order.client_name}</h4>
                        <p className="text-cyan-400 text-xs">{order.product_name}</p>
                      </div>
                      <span className="text-gray-400 text-xs">x{order.quantity}</span>
                    </div>

                    <div className="flex items-center space-x-2 mb-3 text-xs text-gray-400">
                      <Calendar className="w-3 h-3" />
                      <span>{formatDate(order.expected_date)}</span>
                    </div>

                    <div className="flex space-x-2">
                      {order.client_phone && (
                        <button
                          onClick={() => openWhatsApp(order.client_phone!, order.client_name, order.product_name)}
                          className="flex-1 py-2 bg-green-500/20 hover:bg-green-500/30 rounded-lg transition-colors flex items-center justify-center space-x-1"
                          title="WhatsApp"
                        >
                          <MessageCircle className="w-3 h-3 text-green-400" />
                        </button>
                      )}
                      <button
                        onClick={() => handleEdit(order)}
                        className="flex-1 py-2 bg-blue-500/20 hover:bg-blue-500/30 rounded-lg transition-colors flex items-center justify-center space-x-1"
                        title="Editar"
                      >
                        <Edit2 className="w-3 h-3 text-blue-400" />
                      </button>
                      <button
                        onClick={() => handleDelete(order.id)}
                        className="flex-1 py-2 bg-red-500/20 hover:bg-red-500/30 rounded-lg transition-colors flex items-center justify-center space-x-1"
                        title="Excluir"
                      >
                        <Trash2 className="w-3 h-3 text-red-400" />
                      </button>
                    </div>

                    {order.status !== 'delivered' && order.status !== 'cancelled' && (
                      <select
                        value={order.status}
                        onChange={(e) => handleStatusChange(order.id, e.target.value as ProductOrder['status'])}
                        className="w-full mt-2 px-2 py-1 bg-black/50 border border-cyan-500/30 rounded-lg text-white text-xs focus:outline-none focus:border-cyan-400"
                      >
                        <option value="pending">Pendente</option>
                        <option value="ready">Pronto</option>
                        <option value="delivered">Entregue</option>
                        <option value="cancelled">Cancelado</option>
                      </select>
                    )}
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>

        {showForm && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
            <div className="relative w-full max-w-lg bg-gradient-to-br from-gray-900 via-blue-900/50 to-gray-900 rounded-2xl shadow-2xl border-2 border-cyan-400/50 p-8 animate-fade-in">
              <button onClick={resetForm} className="absolute top-4 right-4 p-2 rounded-full bg-black/30 hover:bg-black/50 transition-colors">
                <X className="w-5 h-5 text-white" />
              </button>

              <div className="flex items-center space-x-3 mb-6">
                <div className="w-12 h-12 bg-gradient-to-br from-purple-500 to-pink-600 rounded-xl flex items-center justify-center">
                  <Package className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h2 className="text-2xl font-bold text-white">{editingOrder ? 'Editar Pedido' : 'Novo Pedido'}</h2>
                  <p className="text-sm text-cyan-300">Preencha os dados do pedido</p>
                </div>
              </div>

              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="col-span-2">
                    <label className="block text-sm font-semibold text-cyan-300 mb-2">Nome do Cliente *</label>
                    <input
                      type="text"
                      value={formData.client_name}
                      onChange={(e) => setFormData({ ...formData, client_name: e.target.value })}
                      placeholder="Nome completo"
                      className="w-full px-4 py-3 bg-black/30 border border-cyan-500/30 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:border-cyan-400 focus:ring-2 focus:ring-cyan-400/30"
                    />
                  </div>

                  <div className="col-span-2">
                    <label className="block text-sm font-semibold text-cyan-300 mb-2">Telefone</label>
                    <input
                      type="tel"
                      value={formData.client_phone}
                      onChange={(e) => setFormData({ ...formData, client_phone: e.target.value })}
                      placeholder="21987654321"
                      className="w-full px-4 py-3 bg-black/30 border border-cyan-500/30 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:border-cyan-400 focus:ring-2 focus:ring-cyan-400/30"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-cyan-300 mb-2">Produto *</label>
                    <input
                      type="text"
                      value={formData.product_name}
                      onChange={(e) => setFormData({ ...formData, product_name: e.target.value })}
                      placeholder="Nome do produto"
                      className="w-full px-4 py-3 bg-black/30 border border-cyan-500/30 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:border-cyan-400 focus:ring-2 focus:ring-cyan-400/30"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-cyan-300 mb-2">Quantidade *</label>
                    <input
                      type="number"
                      min="1"
                      value={formData.quantity}
                      onChange={(e) => setFormData({ ...formData, quantity: e.target.value })}
                      className="w-full px-4 py-3 bg-black/30 border border-cyan-500/30 rounded-xl text-white focus:outline-none focus:border-cyan-400 focus:ring-2 focus:ring-cyan-400/30"
                    />
                  </div>

                  <div className="col-span-2">
                    <label className="block text-sm font-semibold text-cyan-300 mb-2">Data Prevista *</label>
                    <input
                      type="date"
                      value={formData.expected_date}
                      onChange={(e) => setFormData({ ...formData, expected_date: e.target.value })}
                      className="w-full px-4 py-3 bg-black/30 border border-cyan-500/30 rounded-xl text-white focus:outline-none focus:border-cyan-400 focus:ring-2 focus:ring-cyan-400/30"
                    />
                  </div>

                  <div className="col-span-2">
                    <label className="block text-sm font-semibold text-cyan-300 mb-2">Observações</label>
                    <textarea
                      value={formData.notes}
                      onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                      placeholder="Notas sobre o pedido..."
                      rows={3}
                      className="w-full px-4 py-3 bg-black/30 border border-cyan-500/30 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:border-cyan-400 focus:ring-2 focus:ring-cyan-400/30 resize-none"
                    />
                  </div>
                </div>

                <div className="flex justify-end space-x-3 pt-4">
                  <button onClick={resetForm} className="px-6 py-3 bg-gray-700 hover:bg-gray-600 text-white font-semibold rounded-xl transition-all">
                    Cancelar
                  </button>
                  <button
                    onClick={handleSave}
                    disabled={!formData.client_name || !formData.product_name || !formData.expected_date}
                    className="px-6 py-3 bg-gradient-to-r from-cyan-500 to-blue-600 text-white font-bold rounded-xl shadow-lg shadow-cyan-500/50 hover:shadow-cyan-500/70 hover:scale-105 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-2"
                  >
                    <Package className="w-5 h-5" />
                    <span>{editingOrder ? 'Atualizar' : 'Salvar'}</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      <style>{`
        @keyframes fade-in {
          from { opacity: 0; transform: scale(0.95); }
          to { opacity: 1; transform: scale(1); }
        }
        .animate-fade-in {
          animation: fade-in 0.3s ease-out;
        }
      `}</style>
    </div>
  );
}
