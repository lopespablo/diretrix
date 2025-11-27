import { useState, useEffect } from 'react';
import { LogOut, Users, TrendingUp, Calendar, BarChart3, Menu, X } from 'lucide-react';
import { usePrometAuth } from './hooks/usePrometAuth';
import PrometLogin from './pages/PrometLogin';
import SellerManagement from './pages/admin/SellerManagement';
import DailySales from './pages/admin/DailySales';
import PeriodConfig from './pages/admin/PeriodConfig';
import PrometDashboard from './pages/seller/PrometDashboard';

export default function AppPromet() {
  const { user, loading, logout, isAdmin, isSeller, isCashier } = usePrometAuth();
  const [currentPage, setCurrentPage] = useState('home');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    if (user) {
      if (isSeller) {
        setCurrentPage('dashboard');
      } else if (isAdmin || isCashier) {
        setCurrentPage('daily-sales');
      }
    }
  }, [user, isAdmin, isSeller, isCashier]);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-cyan-600 mx-auto mb-4"></div>
          <p className="text-slate-600">Carregando...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return <PrometLogin />;
  }

  const adminPages = [
    { id: 'daily-sales', name: 'Lançar Fechamento', icon: TrendingUp },
    { id: 'sellers', name: 'Vendedores', icon: Users },
    { id: 'periods', name: 'Períodos/Cotas', icon: Calendar },
  ];

  const sellerPages = [
    { id: 'dashboard', name: 'Meu Dashboard', icon: BarChart3 },
  ];

  const pages = isSeller ? sellerPages : adminPages;

  function renderPage() {
    switch (currentPage) {
      case 'dashboard':
        return <PrometDashboard />;
      case 'sellers':
        return <SellerManagement />;
      case 'daily-sales':
        return <DailySales />;
      case 'periods':
        return <PeriodConfig />;
      default:
        return <PrometDashboard />;
    }
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <nav className="bg-white shadow-lg">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center gap-8">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-gradient-to-br from-cyan-500 to-blue-600 rounded-lg flex items-center justify-center">
                  <span className="text-white font-bold text-lg">P</span>
                </div>
                <div>
                  <h1 className="text-xl font-bold text-slate-900">PROMET</h1>
                  <p className="text-xs text-slate-600">Sistema de Comissionamento</p>
                </div>
              </div>

              <div className="hidden md:flex items-center gap-2">
                {pages.map((page) => {
                  const Icon = page.icon;
                  const isActive = currentPage === page.id;
                  return (
                    <button
                      key={page.id}
                      onClick={() => setCurrentPage(page.id)}
                      className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-colors ${
                        isActive
                          ? 'bg-cyan-100 text-cyan-700 font-medium'
                          : 'text-slate-600 hover:bg-slate-100'
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                      <span className="text-sm">{page.name}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="hidden md:flex items-center gap-4">
              <div className="text-right">
                <p className="text-sm font-medium text-slate-900">{user.email}</p>
                <p className="text-xs text-slate-600 capitalize">{user.profile.user_type}</p>
              </div>
              <button
                onClick={logout}
                className="flex items-center gap-2 px-4 py-2 text-slate-700 hover:bg-slate-100 rounded-lg transition-colors"
              >
                <LogOut className="w-4 h-4" />
                <span className="text-sm">Sair</span>
              </button>
            </div>

            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden p-2 text-slate-600 hover:bg-slate-100 rounded-lg"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>

        {mobileMenuOpen && (
          <div className="md:hidden border-t border-slate-200">
            <div className="px-4 py-4 space-y-2">
              {pages.map((page) => {
                const Icon = page.icon;
                const isActive = currentPage === page.id;
                return (
                  <button
                    key={page.id}
                    onClick={() => {
                      setCurrentPage(page.id);
                      setMobileMenuOpen(false);
                    }}
                    className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
                      isActive
                        ? 'bg-cyan-100 text-cyan-700 font-medium'
                        : 'text-slate-600 hover:bg-slate-100'
                    }`}
                  >
                    <Icon className="w-5 h-5" />
                    <span>{page.name}</span>
                  </button>
                );
              })}
              <button
                onClick={logout}
                className="w-full flex items-center gap-3 px-4 py-3 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
              >
                <LogOut className="w-5 h-5" />
                <span>Sair</span>
              </button>
            </div>
          </div>
        )}
      </nav>

      <main>{renderPage()}</main>
    </div>
  );
}
