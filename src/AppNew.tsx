import { useState } from 'react';
import HomePage from './pages/HomePage';
import SellerDashboardDemo from './pages/SellerDashboardDemo';
import OwnerDashboardDemo from './pages/OwnerDashboardDemo';
import TrainingDemo from './pages/TrainingDemo';
import RankingPage from './pages/RankingPage';
import ContactPage from './pages/ContactPage';
import VIPClients from './pages/VIPClients';
import ProductOrders from './pages/ProductOrders';
import NavigationDemo from './components/NavigationDemo';

function AppNew() {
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
        return <VIPClients onNavigate={setCurrentPage} />;
      case 'product-orders':
        return <ProductOrders onNavigate={setCurrentPage} />;
      case 'contact':
        return <ContactPage onNavigate={setCurrentPage} />;
      default:
        return <HomePage onNavigate={setCurrentPage} />;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-black">
      <NavigationDemo currentPage={currentPage} onNavigate={setCurrentPage} />
      {renderPage()}
    </div>
  );
}

export default AppNew;
