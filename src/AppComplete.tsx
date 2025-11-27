import { useState } from 'react';
import NavigationDemo from './components/NavigationDemo';
import HomePage from './pages/HomePage';
import SellerDashboardDemo from './pages/SellerDashboardDemo';
import OwnerDashboardDemo from './pages/OwnerDashboardDemo';
import TrainingDemo from './pages/TrainingDemo';
import RankingPage from './pages/RankingPage';
import VIPClientsNew from './pages/VIPClientsNew';
import ProductOrdersNew from './pages/ProductOrdersNew';
import ContactPage from './pages/ContactPage';
import Projection from './pages/Projection';
import SalesAssistant from './pages/SalesAssistant';

function AppComplete() {
  const [currentPage, setCurrentPage] = useState('home');

  const renderPage = () => {
    switch (currentPage) {
      case 'home':
        return <HomePage onNavigate={setCurrentPage} />;
      case 'seller-demo':
        return <SellerDashboardDemo onNavigate={setCurrentPage} />;
      case 'owner-demo':
        return <OwnerDashboardDemo onNavigate={setCurrentPage} />;
      case 'training':
        return <TrainingDemo onNavigate={setCurrentPage} />;
      case 'ranking':
        return <RankingPage onNavigate={setCurrentPage} />;
      case 'vip-clients':
        return <VIPClientsNew vendedorId="demo" />;
      case 'orders':
        return <ProductOrdersNew />;
      case 'projection':
        return <Projection />;
      case 'sales-assistant':
        return <SalesAssistant />;
      case 'contact':
        return <ContactPage onNavigate={setCurrentPage} />;
      default:
        return <HomePage onNavigate={setCurrentPage} />;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-blue-900/20 to-gray-900">
      <NavigationDemo currentPage={currentPage} onNavigate={setCurrentPage} />
      {renderPage()}
    </div>
  );
}

export default AppComplete;
