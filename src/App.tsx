import { useState, useEffect } from 'react';
import Navigation from './components/Navigation';
import Home from './pages/Home';
import Register from './pages/Register';
import Login from './pages/Login';
import SellerDashboard from './pages/SellerDashboardNew';
import OwnerDashboard from './pages/OwnerDashboard';
import Training from './pages/Training';
import Payment from './pages/Payment';
import { useAuth } from './hooks/useAuth';

function App() {
  const [currentPage, setCurrentPage] = useState('home');
  const { user, loading } = useAuth();

  console.log('🔍 App State:', { currentPage, user: user?.email, loading });

  useEffect(() => {
    console.log('🔄 useEffect triggered:', { loading, user: user?.email });
    if (!loading && user) {
      console.log('✅ User logged in, redirecting to dashboard');
      if (user.role === 'owner') {
        setCurrentPage('owner-dashboard');
      } else {
        setCurrentPage('seller-dashboard');
      }
    }
  }, [user, loading]);

  const handleLoginSuccess = (role: string) => {
    console.log('🎯 handleLoginSuccess called with role:', role);
    if (role === 'owner') {
      setCurrentPage('owner-dashboard');
    } else {
      setCurrentPage('seller-dashboard');
    }
  };

  if (loading) {
    console.log('⏳ Showing loading screen');
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">Carregando...</p>
        </div>
      </div>
    );
  }

  console.log('📄 Rendering page:', currentPage);

  const renderPage = () => {
    switch (currentPage) {
      case 'home':
        return <Home onNavigate={setCurrentPage} />;
      case 'register':
        return <Register onNavigate={setCurrentPage} />;
      case 'login':
        return <Login onNavigate={setCurrentPage} onLoginSuccess={handleLoginSuccess} />;
      case 'seller-dashboard':
        return <SellerDashboard onNavigate={setCurrentPage} user={user} />;
      case 'owner-dashboard':
        return <OwnerDashboard onNavigate={setCurrentPage} user={user} />;
      case 'training':
        return <Training onNavigate={setCurrentPage} user={user} />;
      case 'payment':
        return <Payment onNavigate={setCurrentPage} />;
      default:
        return <Home onNavigate={setCurrentPage} />;
    }
  };

  return (
    <div className="min-h-screen bg-white">
      <Navigation
        currentPage={currentPage}
        onNavigate={setCurrentPage}
        user={user}
      />
      {renderPage()}
    </div>
  );
}

export default App;
