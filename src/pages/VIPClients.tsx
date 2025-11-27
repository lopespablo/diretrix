import { useState } from 'react';
import { Plus, Trash2, Search, Phone, Calendar, Gift } from 'lucide-react';

interface VIPClient {
  id: string;
  name: string;
  age: number;
  birthday: string;
  phone: string;
  preferences: string;
  notes: string;
}

interface VIPClientsProps {
  onNavigate: (page: string) => void;
}

export default function VIPClients({ onNavigate }: VIPClientsProps) {
  const [clients, setClients] = useState<VIPClient[]>([
    {
      id: '1',
      name: 'Maria Silva',
      age: 35,
      birthday: '1989-05-15',
      phone: '11987654321',
      preferences: 'Roupas elegantes, cores neutras',
      notes: 'Cliente frequente, gosta de lançamentos',
    },
    {
      id: '2',
      name: 'João Santos',
      age: 42,
      birthday: '1982-11-20',
      phone: '11976543210',
      preferences: 'Calçados esportivos, tênis premium',
      notes: 'Compra para a família toda',
    },
  ]);

  const [showModal, setShowModal] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [newClient, setNewClient] = useState<Omit<VIPClient, 'id'>>({
    name: '',
    age: 0,
    birthday: '',
    phone: '',
    preferences: '',
    notes: '',
  });

  const handleAddClient = () => {
    if (newClient.name && newClient.phone) {
      setClients([...clients, { ...newClient, id: Date.now().toString() }]);
      setNewClient({ name: '', age: 0, birthday: '', phone: '', preferences: '', notes: '' });
      setShowModal(false);
    }
  };

  const handleDeleteClient = (id: string) => {
    setClients(clients.filter(c => c.id !== id));
  };

  const openWhatsApp = (phone: string) => {
    window.open(`https://wa.me/55${phone.replace(/\D/g, '')}`, '_blank');
  };

  const filteredClients = clients.filter(
    c => c.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
         c.phone.includes(searchTerm)
  );

  return (
    <div className="min-h-screen pt-24 pb-12 px-4 sm:px-6 lg:px-8 bg-gradient-to-br from-gray-900 via-blue-900/20 to-gray-900">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8 flex flex-col md:flex-row md:items-center md:justify-between">
          <div>
            <h1 className="text-4xl font-bold text-white mb-2">
              Clientes <span className="text-blue-500">VIP</span>
            </h1>
            <p className="text-gray-400">Gerencie seus clientes especiais</p>
          </div>

          <button
            onClick={() => setShowModal(true)}
            className="mt-4 md:mt-0 px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-semibold shadow-lg shadow-blue-500/50 transition-all flex items-center space-x-2"
          >
            <Plus size={20} />
            <span>Adicionar Cliente VIP</span>
          </button>
        </div>

        <div className="mb-6 relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
          <input
            type="text"
            placeholder="Buscar por nome ou telefone..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-12 pr-4 py-4 bg-gray-800 border border-gray-700 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
          />
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredClients.map((client) => (
            <div
              key={client.id}
              className="p-6 bg-gradient-to-br from-gray-800 to-gray-900 rounded-2xl border border-gray-700 hover:border-blue-500 transition-all"
            >
              <div className="flex items-start justify-between mb-4">
                <div className="flex-1">
                  <h3 className="text-xl font-bold text-white mb-1">{client.name}</h3>
                  <p className="text-gray-400 text-sm">{client.age} anos</p>
                </div>
                <button
                  onClick={() => handleDeleteClient(client.id)}
                  className="p-2 bg-red-500/20 hover:bg-red-500/30 rounded-lg transition-colors"
                >
                  <Trash2 size={18} className="text-red-400" />
                </button>
              </div>

              <div className="space-y-3 mb-4">
                <div className="flex items-center space-x-2 text-sm">
                  <Calendar size={16} className="text-blue-400" />
                  <span className="text-gray-300">
                    {new Date(client.birthday).toLocaleDateString('pt-BR')}
                  </span>
                </div>

                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2 text-sm">
                    <Phone size={16} className="text-green-400" />
                    <span className="text-gray-300">{client.phone}</span>
                  </div>
                  <button
                    onClick={() => openWhatsApp(client.phone)}
                    className="px-3 py-1 bg-green-600 hover:bg-green-700 text-white rounded-lg text-xs font-semibold transition-colors flex items-center space-x-1"
                  >
                    <Phone size={14} />
                    <span>WhatsApp</span>
                  </button>
                </div>

                <div className="flex items-start space-x-2 text-sm">
                  <Gift size={16} className="text-purple-400 flex-shrink-0 mt-0.5" />
                  <span className="text-gray-300">{client.preferences}</span>
                </div>
              </div>

              {client.notes && (
                <div className="pt-4 border-t border-gray-700">
                  <p className="text-xs text-gray-400 italic">{client.notes}</p>
                </div>
              )}
            </div>
          ))}
        </div>

        {filteredClients.length === 0 && (
          <div className="text-center py-12">
            <p className="text-gray-400 text-lg">Nenhum cliente encontrado</p>
          </div>
        )}
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-gradient-to-br from-gray-800 to-gray-900 border-2 border-blue-500 rounded-2xl p-8 max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <h2 className="text-2xl font-bold text-white mb-6">Novo Cliente VIP</h2>

            <div className="space-y-4">
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">Nome Completo *</label>
                  <input
                    type="text"
                    value={newClient.name}
                    onChange={(e) => setNewClient({ ...newClient, name: e.target.value })}
                    className="w-full px-4 py-3 bg-gray-700 border border-gray-600 rounded-xl text-white focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
                    placeholder="Nome do cliente"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">Idade *</label>
                  <input
                    type="number"
                    value={newClient.age || ''}
                    onChange={(e) => setNewClient({ ...newClient, age: Number(e.target.value) })}
                    className="w-full px-4 py-3 bg-gray-700 border border-gray-600 rounded-xl text-white focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
                    placeholder="0"
                  />
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">Data de Aniversário *</label>
                  <input
                    type="date"
                    value={newClient.birthday}
                    onChange={(e) => setNewClient({ ...newClient, birthday: e.target.value })}
                    className="w-full px-4 py-3 bg-gray-700 border border-gray-600 rounded-xl text-white focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">Telefone / WhatsApp *</label>
                  <input
                    type="tel"
                    value={newClient.phone}
                    onChange={(e) => setNewClient({ ...newClient, phone: e.target.value })}
                    className="w-full px-4 py-3 bg-gray-700 border border-gray-600 rounded-xl text-white focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
                    placeholder="11987654321"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Preferências de Produtos</label>
                <input
                  type="text"
                  value={newClient.preferences}
                  onChange={(e) => setNewClient({ ...newClient, preferences: e.target.value })}
                  className="w-full px-4 py-3 bg-gray-700 border border-gray-600 rounded-xl text-white focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
                  placeholder="Ex: Roupas elegantes, cores neutras"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Observações</label>
                <textarea
                  value={newClient.notes}
                  onChange={(e) => setNewClient({ ...newClient, notes: e.target.value })}
                  rows={3}
                  className="w-full px-4 py-3 bg-gray-700 border border-gray-600 rounded-xl text-white focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
                  placeholder="Informações adicionais sobre o cliente"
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
                  onClick={handleAddClient}
                  className="flex-1 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-semibold transition-colors"
                >
                  Adicionar Cliente
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
