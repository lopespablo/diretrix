import { Menu, X, Home, BarChart3, Trophy, GraduationCap, Award, Mail, Star, Package, TrendingUp, MessageCircle } from 'lucide-react';
import { useState } from 'react';

interface NavigationDemoProps {
  currentPage: string;
  onNavigate: (page: string) => void;
}

export default function NavigationDemo({ currentPage, onNavigate }: NavigationDemoProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const menuItems = [
    { id: 'home', label: 'Início', icon: Home },
    { id: 'seller-demo', label: 'Painel Vendedor', icon: BarChart3 },
    { id: 'projection', label: 'Projeção', icon: TrendingUp },
    { id: 'sales-assistant', label: 'Diretrix Coach', icon: MessageCircle },
    { id: 'owner-demo', label: 'Painel Dono', icon: Trophy },
    { id: 'training', label: 'Treinamento', icon: GraduationCap },
    { id: 'ranking', label: 'Rankings', icon: Award },
    { id: 'vip-clients', label: 'Clientes VIP', icon: Star },
    { id: 'orders', label: 'Pedidos', icon: Package },
    { id: 'contact', label: 'Contato', icon: Mail },
  ];

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-gray-900/95 backdrop-blur-sm border-b border-cyan-500/20 shadow-lg shadow-cyan-500/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16 md:h-20">
          <div
            className="flex items-center cursor-pointer group"
            onClick={() => onNavigate('home')}
          >
            <div className="text-2xl md:text-3xl font-bold bg-gradient-to-r from-cyan-400 via-blue-500 to-purple-600 bg-clip-text text-transparent group-hover:scale-105 transition-transform">
              L.O.P.E.S
            </div>
            <div className="ml-2 px-2 py-1 bg-gradient-to-r from-purple-600 to-pink-600 rounded text-white text-xs font-bold">
              DEMO
            </div>
          </div>

          <div className="hidden lg:flex items-center space-x-1">
            {menuItems.map((item) => {
              const Icon = item.icon;
              const isActive = currentPage === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => onNavigate(item.id)}
                  className={`px-4 py-2 rounded-lg flex items-center space-x-2 transition-all duration-300 text-sm font-medium ${
                    isActive
                      ? 'bg-gradient-to-r from-cyan-500 to-blue-600 text-white shadow-lg shadow-cyan-500/50'
                      : 'text-gray-300 hover:text-white hover:bg-gray-800'
                  }`}
                >
                  <Icon size={18} />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>

          <button
            className="lg:hidden text-gray-300 p-2 rounded-lg hover:bg-gray-800 transition-colors"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          >
            {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </div>

      {mobileMenuOpen && (
        <div className="lg:hidden bg-gray-900 border-t border-cyan-500/20">
          <div className="px-4 py-3 space-y-1">
            {menuItems.map((item) => {
              const Icon = item.icon;
              const isActive = currentPage === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => {
                    onNavigate(item.id);
                    setMobileMenuOpen(false);
                  }}
                  className={`w-full px-4 py-3 rounded-lg flex items-center space-x-3 transition-all duration-300 ${
                    isActive
                      ? 'bg-gradient-to-r from-cyan-500 to-blue-600 text-white shadow-lg'
                      : 'text-gray-300 hover:text-white hover:bg-gray-800'
                  }`}
                >
                  <Icon size={20} />
                  <span className="font-medium">{item.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </nav>
  );
}
