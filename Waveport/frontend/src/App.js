import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './context/AuthContext';
import { CartProvider } from './context/CartContext';

// Pages
import HomePage from './pages/HomePage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import AdminLoginPage from './pages/AdminLoginPage';
import MarketplacePage from './pages/MarketplacePage';
import FishDetailPage from './pages/FishDetailPage';
import AuctionsPage from './pages/AuctionsPage';
import CartPage from './pages/CartPage';
import CheckoutPage from './pages/CheckoutPage';
import AboutPage from './pages/AboutPage';
import QnAPage from './pages/QnAPage';
import FeedbackPage from './pages/FeedbackPage';
import WeatherPage from './pages/WeatherPage';

// Dashboards
import FishermanDashboard from './pages/FishermanDashboard';
import BuyerDashboard from './pages/BuyerDashboard';
import AdminDashboard from './pages/AdminDashboard';

// Protected Route
const ProtectedRoute = ({ children, role }) => {
  const { user, loading } = useAuth();
  if (loading) return <div className="loading-screen"><div className="wave-loader"></div></div>;
  if (!user) return <Navigate to="/login" />;
  if (role && user.role !== role) return <Navigate to="/" />;
  return children;
};

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <CartProvider>
          <Toaster
            position="top-right"
            toastOptions={{
              style: {
                background: 'rgba(10, 46, 92, 0.95)',
                color: '#fff',
                border: '1px solid rgba(0, 180, 216, 0.3)',
                backdropFilter: 'blur(10px)',
                borderRadius: '12px',
              },
              duration: 3000,
            }}
          />
          <Routes>
            {/* Public */}
            <Route path="/" element={<HomePage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/admin-login" element={<AdminLoginPage />} />
            <Route path="/marketplace" element={<MarketplacePage />} />
            <Route path="/fish/:id" element={<FishDetailPage />} />
            <Route path="/auctions" element={<AuctionsPage />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="/qna" element={<QnAPage />} />
            <Route path="/feedback" element={<FeedbackPage />} />
            <Route path="/weather" element={<WeatherPage />} />

            {/* Cart & Checkout (buyer) */}
            <Route path="/cart" element={<ProtectedRoute role="buyer"><CartPage /></ProtectedRoute>} />
            <Route path="/checkout" element={<ProtectedRoute role="buyer"><CheckoutPage /></ProtectedRoute>} />

            {/* Dashboards */}
            <Route path="/fisherman/*" element={<ProtectedRoute role="fisherman"><FishermanDashboard /></ProtectedRoute>} />
            <Route path="/buyer/*" element={<ProtectedRoute role="buyer"><BuyerDashboard /></ProtectedRoute>} />
            <Route path="/admin/*" element={<ProtectedRoute role="admin"><AdminDashboard /></ProtectedRoute>} />

            <Route path="*" element={<Navigate to="/" />} />
          </Routes>
        </CartProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
