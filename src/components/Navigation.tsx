import { Menu, X, Home, BarChart3, Trophy, GraduationCap, CreditCard, LogOut, LogIn } from 'lucide-react';
import { useState } from 'react';
import Logo from './Logo';
import { supabase } from '../lib/supabase';

interface NavigationProps {
  currentPage: string;
  onNavigate: (page: string) => void;
  user?: any;
}

export default function Navigation({ currentPage, onNavigate, user }: NavigationProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    onNavigate('home');
    setMobileMenuOpen(false);
  };

  const getMenuItems = () => {
    if (!user) {
      return [
        { id: 'home', label: 'Início', icon: Home },
        { id: 'payment', label: 'Assinar', icon: CreditCard },
      ];
    }

    if (user.role === 'owner') {
      return [
        { id: 'owner-dashboard', label: 'Dashboard', icon: Trophy },
        { id: 'training', label: 'Treinamento', icon: GraduationCap },
      ];
    }

    return [
      { id: 'seller-dashboard', label: 'Dashboard', icon: BarChart3 },
      { id: 'training', label: 'Treinamento', icon: GraduationCap },
    ];
  };

  const menuItems = getMenuItems();

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-white border-b border-gray-200 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16 md:h-20">
          <div className="flex items-center cursor-pointer" onClick={() => onNavigate('home')}>
            <Logo variant="full" className="h-12 md:h-16" />
          </div>

          <div className="hidden lg:flex items-center space-x-2">
            {menuItems.map((item) => {
              const Icon = item.icon;
              const isActive = currentPage === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => onNavigate(item.id)}
                  className={`px-3 xl:px-4 py-2 rounded-lg flex items-center space-x-2 transition-all duration-300 text-sm xl:text-base ${
                    isActive
                      ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/30'
                      : 'text-gray-700 hover:text-blue-600 hover:bg-blue-50'
                  }`}
                >
                  <Icon size={18} />
                  <span className="font-medium">{item.label}</span>
                </button>
              );
            })}

            {user ? (
              <button
                onClick={handleLogout}
                className="px-3 xl:px-4 py-2 rounded-lg flex items-center space-x-2 transition-all duration-300 text-sm xl:text-base text-red-600 hover:bg-red-50"
              >
                <LogOut size={18} />
                <span className="font-medium">Sair</span>
              </button>
            ) : (
              <button
                onClick={() => onNavigate('login')}
                className="px-3 xl:px-4 py-2 rounded-lg flex items-center space-x-2 transition-all duration-300 text-sm xl:text-base bg-blue-600 text-white hover:bg-blue-700"
              >
                <LogIn size={18} />
                <span className="font-medium">Entrar</span>
              </button>
            )}
          </div>

          <button
            className="lg:hidden text-gray-700 p-2 rounded-lg hover:bg-gray-100 transition-colors"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          >
            {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </div>

      {mobileMenuOpen && (
        <div className="lg:hidden bg-white border-t border-gray-200">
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
                      ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/30'
                      : 'text-gray-700 hover:text-blue-600 hover:bg-blue-50'
                  }`}
                >
                  <Icon size={20} />
                  <span className="font-medium">{item.label}</span>
                </button>
              );
            })}

            {user ? (
              <button
                onClick={handleLogout}
                className="w-full px-4 py-3 rounded-lg flex items-center space-x-3 transition-all duration-300 text-red-600 hover:bg-red-50 mt-2 border-t border-gray-200 pt-3"
              >
                <LogOut size={20} />
                <span className="font-medium">Sair</span>
              </button>
            ) : (
              <button
                onClick={() => {
                  onNavigate('login');
                  setMobileMenuOpen(false);
                }}
                className="w-full px-4 py-3 rounded-lg flex items-center space-x-3 transition-all duration-300 bg-blue-600 text-white hover:bg-blue-700 mt-2"
              >
                <LogIn size={20} />
                <span className="font-medium">Entrar</span>
              </button>
            )}
          </div>
        </div>
      )}
    </nav>
  );
}
