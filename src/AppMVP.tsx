import { useState, useEffect } from 'react';
import { Menu, X, Home, TrendingUp, MessageCircle, Star, DollarSign, MoreVertical, Edit, Settings } from 'lucide-react';
import logoImg from './assets/logo.png';
import SellerDashboardComplete from './pages/SellerDashboardComplete';
import RegisterSaleNew from './pages/RegisterSaleNew';
import EditSale from './pages/EditSale';
import SalesList from './pages/SalesList';
import MetaConfig from './pages/MetaConfig';
import ProjectionNew from './pages/ProjectionNew';
import SalesAssistant from './pages/SalesAssistant';
import VIPClientsNew from './pages/VIPClientsNew';
import Commission from './pages/Commission';
import CommissionSettings from './pages/CommissionSettings';
import CommissionToast from './components/CommissionToast';
import { useCommissionNotification } from './hooks/useCommissionNotification';
import { storage, UserPreferences } from './lib/storage';

function AppMVP() {
  const [currentPage, setCurrentPage] = useState('seller-home');
  const [vendedorId] = useState('vendedor-local-001');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [contextMenuOpen, setContextMenuOpen] = useState(false);
  const [pageData, setPageData] = useState<any>(null);
  const [refreshKey, setRefreshKey] = useState(0);
  const [preferences, setPreferences] = useState<UserPreferences | null>(null);
  const { notificationData, showCommissionNotification, hideNotification } = useCommissionNotification();

  useEffect(() => {
    loadPreferences();
  }, [vendedorId]);

  const loadPreferences = async () => {
    try {
      await storage.init();
      let prefs = await storage.getUserPreferences(vendedorId);
      if (!prefs) {
        prefs = await storage.setUserPreferences({
          vendedor_id: vendedorId,
          notifications_enabled: true,
          sound_enabled: true,
          vibration_enabled: true,
          animations_enabled: true,
        });
      }
      setPreferences(prefs);
    } catch (error) {
      console.error('Error loading preferences:', error);
    }
  };

  const handleNavigate = (page: string, data?: any) => {
    if (page === 'seller-home' && (currentPage === 'meta-config' || currentPage === 'projection')) {
      setRefreshKey(prev => prev + 1);
    }
    setCurrentPage(page);
    setPageData(data || null);
  };

  useEffect(() => {
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('/sw.js').catch(() => {});
    }
  }, []);

  const menuItems = [
    { id: 'seller-home', label: 'Início', icon: Home },
    { id: 'projection', label: 'Projeção', icon: TrendingUp },
    { id: 'diretrix-coach', label: 'Coach', icon: MessageCircle },
    { id: 'meus-vips', label: 'VIPs', icon: Star },
    { id: 'commission', label: 'Comissão', icon: DollarSign },
  ];

  const renderPage = () => {
    switch (currentPage) {
      case 'seller-home':
        return <SellerDashboardComplete key={refreshKey} onNavigate={handleNavigate} vendedorId={vendedorId} onSaleRegistered={showCommissionNotification} />;
      case 'register-sale':
        return <RegisterSaleNew onNavigate={handleNavigate} vendedorId={vendedorId} onSaleRegistered={showCommissionNotification} />;
      case 'commission':
        return <Commission onNavigate={handleNavigate} vendedorId={vendedorId} />;
      case 'edit-sale':
        return pageData?.saleId ? (
          <EditSale onNavigate={handleNavigate} vendedorId={vendedorId} saleId={pageData.saleId} />
        ) : (
          <SellerDashboardComplete key={refreshKey} onNavigate={handleNavigate} vendedorId={vendedorId} />
        );
      case 'sales-list':
        return <SalesList onNavigate={handleNavigate} vendedorId={vendedorId} />;
      case 'meta-config':
        return <MetaConfig onNavigate={handleNavigate} vendedorId={vendedorId} />;
      case 'projection':
        return <ProjectionNew key={refreshKey} onNavigate={handleNavigate} vendedorId={vendedorId} />;
      case 'diretrix-coach':
        return <SalesAssistant />;
      case 'meus-vips':
        return <VIPClientsNew vendedorId={vendedorId} />;
      case 'commission-settings':
        return <CommissionSettings onNavigate={handleNavigate} vendedorId={vendedorId} />;
      default:
        return <SellerDashboardComplete key={refreshKey} onNavigate={handleNavigate} vendedorId={vendedorId} onSaleRegistered={showCommissionNotification} />;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-blue-900/20 to-gray-900">
      <nav className="fixed top-0 left-0 right-0 z-50 bg-gray-900/95 backdrop-blur-sm border-b border-cyan-500/20 shadow-lg">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex justify-between items-center h-16">
            <div
              className="flex items-center cursor-pointer group gap-3"
              onClick={() => setCurrentPage('seller-home')}
            >
              <img
                src={logoImg}
                alt="Diretrix Logo"
                className="w-10 h-10 group-hover:scale-110 transition-transform"
              />
              <div className="text-2xl font-bold bg-gradient-to-r from-cyan-400 via-blue-500 to-purple-600 bg-clip-text text-transparent group-hover:scale-105 transition-transform">
                DIRETRIX
              </div>
            </div>

            <div className="hidden md:flex items-center space-x-2">
              {menuItems.map((item) => {
                const Icon = item.icon;
                const isActive = currentPage === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => handleNavigate(item.id)}
                    className={`px-4 py-2 rounded-lg flex items-center space-x-2 transition-all text-sm font-medium ${
                      isActive
                        ? 'bg-gradient-to-r from-cyan-500 to-blue-600 text-white shadow-lg'
                        : 'text-gray-300 hover:text-white hover:bg-gray-800'
                    }`}
                  >
                    <Icon size={18} />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-2">
              <div className="relative">
                <button
                  className="text-gray-300 p-2 rounded-lg hover:bg-gray-800 transition-colors"
                  onClick={() => setContextMenuOpen(!contextMenuOpen)}
                  title="Mais opções"
                >
                  <MoreVertical size={20} />
                </button>

                {contextMenuOpen && (
                  <>
                    <div
                      className="fixed inset-0 z-40"
                      onClick={() => setContextMenuOpen(false)}
                    />
                    <div className="absolute right-0 top-full mt-2 w-56 bg-gray-800 border border-cyan-500/30 rounded-xl shadow-2xl z-50 overflow-hidden">
                      <div className="py-2">
                        <button
                          onClick={() => {
                            handleNavigate('meta-config');
                            setContextMenuOpen(false);
                          }}
                          className="w-full px-4 py-3 text-left text-white hover:bg-cyan-500/20 transition-colors flex items-center gap-3"
                        >
                          <Edit className="w-4 h-4 text-cyan-400" />
                          <div>
                            <div className="font-semibold text-sm">Editar Meta</div>
                            <div className="text-xs text-gray-400">Ajustar período e valor</div>
                          </div>
                        </button>
                        <button
                          onClick={() => {
                            handleNavigate('commission-settings');
                            setContextMenuOpen(false);
                          }}
                          className="w-full px-4 py-3 text-left text-white hover:bg-purple-500/20 transition-colors flex items-center gap-3"
                        >
                          <Settings className="w-4 h-4 text-purple-400" />
                          <div>
                            <div className="font-semibold text-sm">Configurar Comissões</div>
                            <div className="text-xs text-gray-400">Percentuais e bônus</div>
                          </div>
                        </button>
                      </div>
                    </div>
                  </>
                )}
              </div>

              <button
                className="md:hidden text-gray-300 p-2 rounded-lg hover:bg-gray-800"
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              >
                {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
              </button>
            </div>
          </div>
        </div>

        {mobileMenuOpen && (
          <div className="md:hidden bg-gray-900 border-t border-cyan-500/20">
            <div className="px-4 py-3 space-y-1">
              {menuItems.map((item) => {
                const Icon = item.icon;
                const isActive = currentPage === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => {
                      handleNavigate(item.id);
                      setMobileMenuOpen(false);
                    }}
                    className={`w-full px-4 py-3 rounded-lg flex items-center space-x-3 transition-all ${
                      isActive
                        ? 'bg-gradient-to-r from-cyan-500 to-blue-600 text-white'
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

      {renderPage()}

      <div className="fixed bottom-0 left-0 right-0 bg-gray-900/95 backdrop-blur-sm border-t border-cyan-500/20 md:hidden z-40">
        <div className="grid grid-cols-5 p-2">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentPage === item.id;
            return (
              <button
                key={item.id}
                onClick={() => handleNavigate(item.id)}
                className={`flex flex-col items-center justify-center py-2 rounded-lg transition-all ${
                  isActive ? 'bg-cyan-500/20 text-cyan-400' : 'text-gray-400'
                }`}
              >
                <Icon size={18} />
                <span className="text-[10px] mt-1 font-medium truncate w-full text-center">{item.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {notificationData && preferences?.notifications_enabled && (
        <CommissionToast
          isVisible={notificationData.isVisible}
          onClose={hideNotification}
          saleValue={notificationData.saleValue}
          commissionPct={notificationData.commissionPct}
          commissionValue={notificationData.commissionValue}
          totalCycleCommission={notificationData.totalCycleCommission}
          metaPercent={notificationData.metaPercent}
          messageType={notificationData.messageType}
          onViewCommission={() => handleNavigate('commission')}
          soundEnabled={preferences?.sound_enabled}
          animationsEnabled={preferences?.animations_enabled}
        />
      )}
    </div>
  );
}

export default AppMVP;
