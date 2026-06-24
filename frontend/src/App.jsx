import { useState } from 'react';
import { CartProvider, useCart } from './store/cartContext';
import Home from './pages/Home';
import Categories from './pages/Categories';
import ProductDetail from './pages/ProductDetail';
import Cart from './pages/Cart';
import Chat from './pages/Chat';
import Profile from './pages/Profile';

const TABS = [
  { key: 'home', label: '首页', icon: '🏠' },
  { key: 'categories', label: '分类', icon: '🔍' },
  { key: 'cart', label: '购物车', icon: '🛒' },
  { key: 'chat', label: '客服', icon: '💬' },
  { key: 'profile', label: '我的', icon: '👤' },
];

function AppContent() {
  const [activeTab, setActiveTab] = useState('home');
  const [selectedProduct, setSelectedProduct] = useState(null);
  const { totalCount } = useCart();

  const handleProductClick = (product) => {
    setSelectedProduct(product);
  };

  const handleBack = () => {
    setSelectedProduct(null);
  };

  const navigateTo = (tab) => {
    setActiveTab(tab);
    setSelectedProduct(null);
  };

  const renderPage = () => {
    if (selectedProduct) {
      return <ProductDetail product={selectedProduct} onBack={handleBack} />;
    }
    switch (activeTab) {
      case 'home': return <Home onProductClick={handleProductClick} />;
      case 'categories': return <Categories onProductClick={handleProductClick} />;
      case 'cart': return <Cart />;
      case 'chat': return <Chat />;
      case 'profile': return <Profile onNavigate={navigateTo} />;
      default: return <Home onProductClick={handleProductClick} />;
    }
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <div style={{ flex: 1 }}>
        {renderPage()}
      </div>

      {/* 底部导航 */}
      <nav className="bottom-nav">
        {TABS.map(tab => (
          <button
            key={tab.key}
            className={`nav-item ${activeTab === tab.key && !selectedProduct ? 'active' : ''}`}
            onClick={() => navigateTo(tab.key)}
          >
            <span className="icon" style={{ position: 'relative' }}>
              {tab.icon}
              {tab.key === 'cart' && totalCount > 0 && (
                <span className="cart-badge" style={{ top: -6, right: -12 }}>
                  {totalCount > 99 ? '99+' : totalCount}
                </span>
              )}
            </span>
            <span className="label">{tab.label}</span>
          </button>
        ))}
      </nav>
    </div>
  );
}

export default function App() {
  return (
    <CartProvider>
      <AppContent />
    </CartProvider>
  );
}
