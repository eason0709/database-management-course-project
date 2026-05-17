import React, { useState, useEffect } from 'react';
import api from './api';

// ============ 主 App ============
export default function App() {
  const [currentUser, setCurrentUser] = useState(null);
  const [view, setView] = useState('home');
  const [selectedRestaurant, setSelectedRestaurant] = useState(null);
  const [cart, setCart] = useState([]);
  const [toast, setToast] = useState(null);

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  const logout = () => {
    setCurrentUser(null);
    setView('home');
    setCart([]);
    showToast('已登出');
  };

  return (
    <div style={{ minHeight: '100vh' }}>
      {/* Toast 通知 */}
      {toast && (
        <div style={{
          position: 'fixed',
          top: 20,
          left: '50%',
          transform: 'translateX(-50%)',
          background: toast.type === 'success' ? '#22c55e' : '#ef4444',
          color: 'white',
          padding: '12px 24px',
          borderRadius: 12,
          fontWeight: 600,
          zIndex: 1000,
          boxShadow: '0 4px 20px rgba(0,0,0,0.2)',
        }} className="animate-slideUp">
          {toast.message}
        </div>
      )}

      {/* Header */}
      <Header 
        currentUser={currentUser}
        cart={cart}
        view={view}
        setView={setView}
        setSelectedRestaurant={setSelectedRestaurant}
        logout={logout}
      />

      {/* Main Content */}
      <main style={{ maxWidth: 1200, margin: '0 auto', padding: '32px 24px' }}>
        {!currentUser ? (
          // 未登入狀態
          view === 'login' ? (
            <LoginPage setCurrentUser={setCurrentUser} setView={setView} showToast={showToast} />
          ) : view === 'register' ? (
            <RegisterPage setView={setView} showToast={showToast} />
          ) : view === 'merchant-login' ? (
            <MerchantLoginPage setCurrentUser={setCurrentUser} setView={setView} showToast={showToast} />
          ) : (
            <HomePage 
              setView={setView}
              setSelectedRestaurant={setSelectedRestaurant}
              currentUser={currentUser}
            />
          )
        ) : currentUser.role === 'user' ? (
          // 使用者端
          view === 'restaurant' && selectedRestaurant ? (
            <RestaurantPage 
              restaurant={selectedRestaurant}
              cart={cart}
              setCart={setCart}
              currentUser={currentUser}
              setView={setView}
              setSelectedRestaurant={setSelectedRestaurant}
              showToast={showToast}
            />
          ) : view === 'cart' ? (
            <CartPage 
              cart={cart}
              setCart={setCart}
              currentUser={currentUser}
              setView={setView}
              showToast={showToast}
            />
          ) : view === 'orders' ? (
            <OrdersPage currentUser={currentUser} showToast={showToast} />
          ) : view === 'favorites' ? (
            <FavoritesPage 
              currentUser={currentUser}
              setView={setView}
              setSelectedRestaurant={setSelectedRestaurant}
            />
          ) : (
            <HomePage 
              setView={setView}
              setSelectedRestaurant={setSelectedRestaurant}
              currentUser={currentUser}
            />
          )
        ) : (
          // 商家端
          view === 'merchant-orders' ? (
            <MerchantOrdersPage currentUser={currentUser} showToast={showToast} />
          ) : (
            <MerchantDashboard currentUser={currentUser} setView={setView} />
          )
        )}
      </main>

      {/* 浮動購物車按鈕 */}
      {currentUser?.role === 'user' && view !== 'cart' && cart.length > 0 && (
        <button
          onClick={() => setView('cart')}
          className="btn-hover animate-pulse"
          style={{
            position: 'fixed',
            bottom: 24,
            right: 24,
            background: 'linear-gradient(135deg, #f59e0b, #d97706)',
            color: 'white',
            border: 'none',
            padding: '16px 24px',
            borderRadius: 30,
            fontWeight: 700,
            fontSize: 16,
            cursor: 'pointer',
            boxShadow: '0 8px 30px rgba(245,158,11,0.4)',
            zIndex: 50,
          }}
        >
          🛒 ${cart.reduce((sum, c) => sum + c.price * c.quantity, 0)} · 結帳
        </button>
      )}

      {/* Footer */}
      <footer style={{
        textAlign: 'center',
        padding: '32px 24px',
        color: '#92400e',
        fontSize: 14,
      }}>
        <p>MiniEats © 2024 — 校園與周邊商圈線上訂餐平台</p>
        <p style={{ marginTop: 8, fontSize: 12, opacity: 0.7 }}>
          資料庫管理 114-1 期末專案 · 第八組
        </p>
      </footer>
    </div>
  );
}

// ============ Header ============
function Header({ currentUser, cart, view, setView, setSelectedRestaurant, logout }) {
  return (
    <header style={{
      background: 'rgba(255,255,255,0.95)',
      backdropFilter: 'blur(20px)',
      padding: '16px 24px',
      position: 'sticky',
      top: 0,
      zIndex: 100,
      borderBottom: '3px solid #f59e0b',
      boxShadow: '0 4px 20px rgba(0,0,0,0.1)',
    }}>
      <div style={{ maxWidth: 1200, margin: '0 auto', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div 
          onClick={() => { setView('home'); setSelectedRestaurant(null); }}
          style={{ cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 12 }}
        >
          <span style={{ fontSize: 36 }} className="animate-float">🍽️</span>
          <div>
            <h1 style={{ fontSize: 28, fontWeight: 900, color: '#b45309', letterSpacing: -1 }}>MiniEats</h1>
            <p style={{ fontSize: 11, color: '#92400e', fontWeight: 500 }}>校園美食一鍵送達</p>
          </div>
        </div>
        
        <nav style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          {!currentUser ? (
            <>
              <NavButton active={view === 'home'} onClick={() => setView('home')}>🏠 首頁</NavButton>
              <NavButton active={view === 'login'} onClick={() => setView('login')}>👤 登入</NavButton>
              <NavButton active={view === 'merchant-login'} onClick={() => setView('merchant-login')}>🏪 商家</NavButton>
            </>
          ) : currentUser.role === 'user' ? (
            <>
              <NavButton active={view === 'home'} onClick={() => { setView('home'); setSelectedRestaurant(null); }}>🏠 首頁</NavButton>
              <NavButton active={view === 'cart'} onClick={() => setView('cart')}>🛒 購物車 ({cart.length})</NavButton>
              <NavButton active={view === 'orders'} onClick={() => setView('orders')}>📋 訂單</NavButton>
              <NavButton active={view === 'favorites'} onClick={() => setView('favorites')}>❤️ 收藏</NavButton>
              <span style={{ color: '#78350f', fontWeight: 600, marginLeft: 8 }}>Hi, {currentUser.name}</span>
              <NavButton onClick={logout}>登出</NavButton>
            </>
          ) : (
            <>
              <NavButton active={view === 'home'} onClick={() => setView('home')}>🏠 總覽</NavButton>
              <NavButton active={view === 'merchant-orders'} onClick={() => setView('merchant-orders')}>📋 訂單管理</NavButton>
              <span style={{ color: '#78350f', fontWeight: 600, marginLeft: 8 }}>🏪 {currentUser.name}</span>
              <NavButton onClick={logout}>登出</NavButton>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}

function NavButton({ children, active, onClick }) {
  return (
    <button
      onClick={onClick}
      className="btn-hover"
      style={{
        padding: '10px 18px',
        borderRadius: 25,
        border: 'none',
        background: active ? 'linear-gradient(135deg, #f59e0b, #d97706)' : '#fef3c7',
        color: active ? 'white' : '#92400e',
        fontWeight: 600,
        cursor: 'pointer',
        fontSize: 14,
      }}
    >
      {children}
    </button>
  );
}

// ============ 首頁 ============
function HomePage({ setView, setSelectedRestaurant, currentUser }) {
  const [restaurants, setRestaurants] = useState([]);
  const [categories, setCategories] = useState([]);
  const [filter, setFilter] = useState('全部');
  const [searchKeyword, setSearchKeyword] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    const [catRes, restRes] = await Promise.all([
      api.getCategories(),
      api.getRestaurants(),
    ]);
    if (catRes.success) setCategories(catRes.data);
    if (restRes.success) setRestaurants(restRes.data);
    setLoading(false);
  };

  const filteredRestaurants = restaurants.filter(r => {
    if (filter !== '全部' && r.category_name !== filter) return false;
    if (searchKeyword && !r.name.toLowerCase().includes(searchKeyword.toLowerCase())) return false;
    return true;
  });

  const handleRestaurantClick = (restaurant) => {
    setSelectedRestaurant(restaurant);
    setView('restaurant');
  };

  return (
    <div className="animate-slideUp">
      <div style={{ textAlign: 'center', marginBottom: 40 }}>
        <h2 style={{ fontSize: 36, fontWeight: 900, color: '#78350f', marginBottom: 8 }}>
          今天想吃什麼？
        </h2>
        <p style={{ color: '#92400e', fontSize: 16 }}>探索校園周邊的美味餐廳</p>
      </div>

      {/* 搜尋框 */}
      <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 24 }}>
        <input
          type="text"
          placeholder="🔍 搜尋餐廳..."
          value={searchKeyword}
          onChange={(e) => setSearchKeyword(e.target.value)}
          style={{
            padding: '14px 24px',
            borderRadius: 30,
            border: '2px solid #fde68a',
            fontSize: 16,
            width: 300,
            outline: 'none',
          }}
        />
      </div>

      {/* 分類篩選 */}
      <div style={{ display: 'flex', gap: 12, marginBottom: 32, justifyContent: 'center', flexWrap: 'wrap' }}>
        <FilterButton active={filter === '全部'} onClick={() => setFilter('全部')}>全部</FilterButton>
        {categories.map(cat => (
          <FilterButton 
            key={cat.category_id} 
            active={filter === cat.name}
            onClick={() => setFilter(cat.name)}
          >
            {cat.name}
          </FilterButton>
        ))}
      </div>

      {/* 餐廳列表 */}
      {loading ? (
        <div style={{ textAlign: 'center', padding: 60 }}>
          <div style={{ fontSize: 48 }} className="animate-pulse">🍽️</div>
          <p style={{ color: '#92400e', marginTop: 16 }}>載入中...</p>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 24 }}>
          {filteredRestaurants.map((r, i) => (
            <RestaurantCard 
              key={r.restaurant_id} 
              restaurant={r} 
              index={i}
              onClick={() => handleRestaurantClick(r)}
            />
          ))}
        </div>
      )}

      {/* 未登入提示 */}
      {!currentUser && (
        <div style={{
          marginTop: 48,
          padding: 24,
          background: 'rgba(255,255,255,0.8)',
          borderRadius: 16,
          textAlign: 'center',
        }}>
          <p style={{ color: '#78350f', marginBottom: 12 }}>登入後即可開始訂餐！</p>
          <button
            onClick={() => setView('login')}
            className="btn-hover"
            style={{
              background: 'linear-gradient(135deg, #f59e0b, #d97706)',
              color: 'white',
              border: 'none',
              padding: '12px 32px',
              borderRadius: 25,
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            立即登入
          </button>
        </div>
      )}
    </div>
  );
}

function FilterButton({ children, active, onClick }) {
  return (
    <button
      onClick={onClick}
      className="btn-hover"
      style={{
        padding: '12px 24px',
        borderRadius: 30,
        border: active ? '2px solid #d97706' : '2px solid transparent',
        background: active ? 'white' : 'rgba(255,255,255,0.6)',
        color: '#78350f',
        fontWeight: 600,
        cursor: 'pointer',
      }}
    >
      {children}
    </button>
  );
}

function RestaurantCard({ restaurant, index, onClick }) {
  return (
    <div
      onClick={onClick}
      className="card-hover"
      style={{
        background: 'white',
        borderRadius: 20,
        overflow: 'hidden',
        cursor: 'pointer',
        boxShadow: '0 8px 30px rgba(0,0,0,0.08)',
        animation: `slideUp 0.4s ease ${index * 0.1}s both`,
      }}
    >
      <div style={{
        height: 140,
        background: 'linear-gradient(135deg, #fef3c7, #fde68a)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontSize: 72,
      }}>
        {restaurant.image || '🍽️'}
      </div>
      <div style={{ padding: 20 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', marginBottom: 8 }}>
          <h3 style={{ fontSize: 20, fontWeight: 700, color: '#78350f' }}>{restaurant.name}</h3>
          <span style={{
            background: '#fef3c7',
            padding: '4px 10px',
            borderRadius: 12,
            fontSize: 12,
            fontWeight: 600,
            color: '#92400e',
          }}>
            {restaurant.category_name}
          </span>
        </div>
        <div style={{ display: 'flex', gap: 16, color: '#78350f', fontSize: 14 }}>
          <span>⭐ {restaurant.rating_avg}</span>
          <span>📍 {restaurant.status === 'open' ? '營業中' : '休息中'}</span>
        </div>
      </div>
    </div>
  );
}

// ============ 登入頁 ============
function LoginPage({ setCurrentUser, setView, showToast }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    const result = await api.login(email, password);
    setLoading(false);
    
    if (result.success) {
      setCurrentUser(result.data);
      setView('home');
      showToast(`歡迎回來，${result.data.name}！`);
    } else {
      showToast(result.message, 'error');
    }
  };

  return (
    <div className="animate-slideUp" style={{ maxWidth: 400, margin: '0 auto' }}>
      <div style={{
        background: 'white',
        borderRadius: 24,
        padding: 40,
        boxShadow: '0 10px 40px rgba(0,0,0,0.1)',
      }}>
        <h2 style={{ fontSize: 28, fontWeight: 900, color: '#78350f', marginBottom: 8, textAlign: 'center' }}>
          使用者登入
        </h2>
        <p style={{ color: '#92400e', textAlign: 'center', marginBottom: 32 }}>
          歡迎回到 MiniEats
        </p>

        <form onSubmit={handleSubmit}>
          <div style={{ marginBottom: 20 }}>
            <label style={{ display: 'block', marginBottom: 8, color: '#78350f', fontWeight: 600 }}>Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="user@test.com"
              required
              style={{
                width: '100%',
                padding: '14px 16px',
                borderRadius: 12,
                border: '2px solid #fde68a',
                fontSize: 16,
                outline: 'none',
              }}
            />
          </div>

          <div style={{ marginBottom: 24 }}>
            <label style={{ display: 'block', marginBottom: 8, color: '#78350f', fontWeight: 600 }}>密碼</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="123456"
              required
              style={{
                width: '100%',
                padding: '14px 16px',
                borderRadius: 12,
                border: '2px solid #fde68a',
                fontSize: 16,
                outline: 'none',
              }}
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="btn-hover"
            style={{
              width: '100%',
              padding: '14px',
              borderRadius: 12,
              border: 'none',
              background: 'linear-gradient(135deg, #f59e0b, #d97706)',
              color: 'white',
              fontSize: 16,
              fontWeight: 700,
              cursor: loading ? 'not-allowed' : 'pointer',
              opacity: loading ? 0.7 : 1,
            }}
          >
            {loading ? '登入中...' : '登入'}
          </button>
        </form>

        <p style={{ textAlign: 'center', marginTop: 24, color: '#92400e' }}>
          還沒有帳號？
          <button 
            onClick={() => setView('register')}
            style={{ background: 'none', border: 'none', color: '#d97706', fontWeight: 600, cursor: 'pointer' }}
          >
            立即註冊
          </button>
        </p>

        <div style={{ marginTop: 24, padding: 16, background: '#fef3c7', borderRadius: 12 }}>
          <p style={{ fontSize: 12, color: '#92400e', marginBottom: 4 }}>測試帳號：</p>
          <p style={{ fontSize: 12, color: '#78350f' }}>Email: user@test.com</p>
          <p style={{ fontSize: 12, color: '#78350f' }}>密碼: 123456</p>
        </div>
      </div>
    </div>
  );
}

// ============ 註冊頁 ============
function RegisterPage({ setView, showToast }) {
  const [form, setForm] = useState({ name: '', email: '', password: '', phone: '', address: '' });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    const result = await api.register(form);
    setLoading(false);
    
    if (result.success) {
      showToast('註冊成功！請登入');
      setView('login');
    } else {
      showToast(result.message, 'error');
    }
  };

  return (
    <div className="animate-slideUp" style={{ maxWidth: 400, margin: '0 auto' }}>
      <div style={{
        background: 'white',
        borderRadius: 24,
        padding: 40,
        boxShadow: '0 10px 40px rgba(0,0,0,0.1)',
      }}>
        <h2 style={{ fontSize: 28, fontWeight: 900, color: '#78350f', marginBottom: 32, textAlign: 'center' }}>
          註冊新帳號
        </h2>

        <form onSubmit={handleSubmit}>
          {[
            { key: 'name', label: '姓名', type: 'text', placeholder: '王小明' },
            { key: 'email', label: 'Email', type: 'email', placeholder: 'email@example.com' },
            { key: 'password', label: '密碼', type: 'password', placeholder: '至少6個字元' },
            { key: 'phone', label: '電話', type: 'tel', placeholder: '0912345678' },
            { key: 'address', label: '外送地址', type: 'text', placeholder: '台北市大安區...' },
          ].map(field => (
            <div key={field.key} style={{ marginBottom: 16 }}>
              <label style={{ display: 'block', marginBottom: 6, color: '#78350f', fontWeight: 600, fontSize: 14 }}>
                {field.label}
              </label>
              <input
                type={field.type}
                value={form[field.key]}
                onChange={(e) => setForm({ ...form, [field.key]: e.target.value })}
                placeholder={field.placeholder}
                required
                style={{
                  width: '100%',
                  padding: '12px 14px',
                  borderRadius: 10,
                  border: '2px solid #fde68a',
                  fontSize: 14,
                  outline: 'none',
                }}
              />
            </div>
          ))}

          <button
            type="submit"
            disabled={loading}
            className="btn-hover"
            style={{
              width: '100%',
              padding: '14px',
              borderRadius: 12,
              border: 'none',
              background: 'linear-gradient(135deg, #22c55e, #16a34a)',
              color: 'white',
              fontSize: 16,
              fontWeight: 700,
              cursor: loading ? 'not-allowed' : 'pointer',
              marginTop: 8,
            }}
          >
            {loading ? '註冊中...' : '註冊'}
          </button>
        </form>

        <p style={{ textAlign: 'center', marginTop: 24, color: '#92400e' }}>
          已有帳號？
          <button 
            onClick={() => setView('login')}
            style={{ background: 'none', border: 'none', color: '#d97706', fontWeight: 600, cursor: 'pointer' }}
          >
            返回登入
          </button>
        </p>
      </div>
    </div>
  );
}

// ============ 商家登入頁 ============
function MerchantLoginPage({ setCurrentUser, setView, showToast }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    const result = await api.merchantLogin(email, password);
    setLoading(false);
    
    if (result.success) {
      setCurrentUser(result.data);
      setView('home');
      showToast(`歡迎回來，${result.data.name}！`);
    } else {
      showToast(result.message, 'error');
    }
  };

  return (
    <div className="animate-slideUp" style={{ maxWidth: 400, margin: '0 auto' }}>
      <div style={{
        background: 'white',
        borderRadius: 24,
        padding: 40,
        boxShadow: '0 10px 40px rgba(0,0,0,0.1)',
      }}>
        <h2 style={{ fontSize: 28, fontWeight: 900, color: '#78350f', marginBottom: 8, textAlign: 'center' }}>
          🏪 商家登入
        </h2>
        <p style={{ color: '#92400e', textAlign: 'center', marginBottom: 32 }}>
          管理您的餐廳
        </p>

        <form onSubmit={handleSubmit}>
          <div style={{ marginBottom: 20 }}>
            <label style={{ display: 'block', marginBottom: 8, color: '#78350f', fontWeight: 600 }}>Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="merchant@test.com"
              required
              style={{
                width: '100%',
                padding: '14px 16px',
                borderRadius: 12,
                border: '2px solid #fde68a',
                fontSize: 16,
                outline: 'none',
              }}
            />
          </div>

          <div style={{ marginBottom: 24 }}>
            <label style={{ display: 'block', marginBottom: 8, color: '#78350f', fontWeight: 600 }}>密碼</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="123456"
              required
              style={{
                width: '100%',
                padding: '14px 16px',
                borderRadius: 12,
                border: '2px solid #fde68a',
                fontSize: 16,
                outline: 'none',
              }}
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="btn-hover"
            style={{
              width: '100%',
              padding: '14px',
              borderRadius: 12,
              border: 'none',
              background: 'linear-gradient(135deg, #8b5cf6, #7c3aed)',
              color: 'white',
              fontSize: 16,
              fontWeight: 700,
              cursor: loading ? 'not-allowed' : 'pointer',
            }}
          >
            {loading ? '登入中...' : '商家登入'}
          </button>
        </form>

        <div style={{ marginTop: 24, padding: 16, background: '#fef3c7', borderRadius: 12 }}>
          <p style={{ fontSize: 12, color: '#92400e', marginBottom: 4 }}>測試帳號：</p>
          <p style={{ fontSize: 12, color: '#78350f' }}>Email: merchant@test.com</p>
          <p style={{ fontSize: 12, color: '#78350f' }}>密碼: 123456</p>
        </div>
      </div>
    </div>
  );
}

// ============ 餐廳詳情頁 ============
function RestaurantPage({ restaurant, cart, setCart, currentUser, setView, setSelectedRestaurant, showToast }) {
  const [menu, setMenu] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('menu');

  useEffect(() => {
    loadData();
  }, [restaurant.restaurant_id]);

  const loadData = async () => {
    setLoading(true);
    const [menuRes, reviewRes] = await Promise.all([
      api.getMenu(restaurant.restaurant_id),
      api.getReviews(restaurant.restaurant_id),
    ]);
    if (menuRes.success) setMenu(menuRes.data);
    if (reviewRes.success) setReviews(reviewRes.data);
    setLoading(false);
  };

  const addToCart = (item) => {
    const existing = cart.find(c => c.item_id === item.item_id);
    if (existing) {
      setCart(cart.map(c => c.item_id === item.item_id ? { ...c, quantity: c.quantity + 1 } : c));
    } else {
      setCart([...cart, { ...item, restaurant_id: restaurant.restaurant_id, restaurant_name: restaurant.name, quantity: 1 }]);
    }
    showToast(`已加入 ${item.name}`);
  };

  const handleFavorite = async () => {
    await api.addFavorite(currentUser.user_id, restaurant.restaurant_id);
    showToast('已加入收藏 ❤️');
  };

  return (
    <div className="animate-slideUp">
      <button
        onClick={() => { setView('home'); setSelectedRestaurant(null); }}
        className="btn-hover"
        style={{
          background: 'white',
          border: 'none',
          padding: '10px 20px',
          borderRadius: 20,
          marginBottom: 24,
          cursor: 'pointer',
          fontWeight: 600,
          color: '#78350f',
          boxShadow: '0 4px 15px rgba(0,0,0,0.1)',
        }}
      >
        ← 返回餐廳列表
      </button>

      <div style={{
        background: 'white',
        borderRadius: 24,
        overflow: 'hidden',
        boxShadow: '0 10px 40px rgba(0,0,0,0.1)',
      }}>
        {/* 餐廳資訊 */}
        <div style={{
          height: 180,
          background: 'linear-gradient(135deg, #fef3c7, #fde68a)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontSize: 100,
        }}>
          {restaurant.image || '🍽️'}
        </div>
        
        <div style={{ padding: 32 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
            <div>
              <h2 style={{ fontSize: 32, fontWeight: 900, color: '#78350f' }}>{restaurant.name}</h2>
              <p style={{ color: '#92400e', marginTop: 4 }}>
                ⭐ {restaurant.rating_avg} · 📍 {restaurant.address}
              </p>
              <p style={{ color: '#92400e', fontSize: 14, marginTop: 4 }}>
                🕐 {restaurant.open_hour} · 📞 {restaurant.phone}
              </p>
            </div>
            <button
              onClick={handleFavorite}
              className="btn-hover"
              style={{
                background: '#fee2e2',
                border: 'none',
                padding: '12px 20px',
                borderRadius: 20,
                cursor: 'pointer',
                fontSize: 16,
              }}
            >
              ❤️ 收藏
            </button>
          </div>

          {/* Tab */}
          <div style={{ display: 'flex', gap: 8, marginBottom: 24 }}>
            <button
              onClick={() => setActiveTab('menu')}
              style={{
                padding: '10px 20px',
                borderRadius: 20,
                border: 'none',
                background: activeTab === 'menu' ? '#f59e0b' : '#fef3c7',
                color: activeTab === 'menu' ? 'white' : '#78350f',
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              菜單
            </button>
            <button
              onClick={() => setActiveTab('reviews')}
              style={{
                padding: '10px 20px',
                borderRadius: 20,
                border: 'none',
                background: activeTab === 'reviews' ? '#f59e0b' : '#fef3c7',
                color: activeTab === 'reviews' ? 'white' : '#78350f',
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              評價 ({reviews.length})
            </button>
          </div>

          {loading ? (
            <div style={{ textAlign: 'center', padding: 40 }}>載入中...</div>
          ) : activeTab === 'menu' ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {menu.map(item => (
                <div
                  key={item.item_id}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    padding: 16,
                    background: '#fefce8',
                    borderRadius: 16,
                    border: '2px solid #fef3c7',
                  }}
                >
                  <div>
                    <h4 style={{ fontWeight: 700, color: '#78350f', marginBottom: 4 }}>{item.name}</h4>
                    <p style={{ fontSize: 13, color: '#92400e' }}>{item.description}</p>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                    <span style={{ fontWeight: 700, color: '#d97706', fontSize: 18 }}>${item.price}</span>
                    <button
                      onClick={() => addToCart(item)}
                      className="btn-hover"
                      style={{
                        background: 'linear-gradient(135deg, #f59e0b, #d97706)',
                        color: 'white',
                        border: 'none',
                        padding: '10px 20px',
                        borderRadius: 20,
                        fontWeight: 600,
                        cursor: 'pointer',
                      }}
                    >
                      + 加入
                    </button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div>
              {reviews.length === 0 ? (
                <p style={{ textAlign: 'center', color: '#92400e', padding: 40 }}>尚無評價</p>
              ) : (
                reviews.map(r => (
                  <div key={r.review_id} style={{ padding: 16, borderBottom: '1px solid #fef3c7' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                      <span style={{ fontWeight: 600, color: '#78350f' }}>{r.user_name}</span>
                      <span style={{ color: '#f59e0b' }}>{'⭐'.repeat(r.rating)}</span>
                    </div>
                    {r.comment && <p style={{ color: '#92400e', marginTop: 8 }}>{r.comment}</p>}
                  </div>
                ))
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// ============ 購物車頁 ============
function CartPage({ cart, setCart, currentUser, setView, showToast }) {
  const [paymentMethod, setPaymentMethod] = useState('credit_card');
  const [loading, setLoading] = useState(false);

  const updateQty = (itemId, delta) => {
    setCart(cart.map(c => {
      if (c.item_id === itemId) {
        const newQty = c.quantity + delta;
        return newQty > 0 ? { ...c, quantity: newQty } : c;
      }
      return c;
    }).filter(c => c.quantity > 0));
  };

  const removeItem = (itemId) => {
    setCart(cart.filter(c => c.item_id !== itemId));
  };

  const total = cart.reduce((sum, c) => sum + c.price * c.quantity, 0);

  // 依餐廳分組
  const groupedCart = cart.reduce((acc, item) => {
    if (!acc[item.restaurant_id]) {
      acc[item.restaurant_id] = { restaurant_name: item.restaurant_name, items: [] };
    }
    acc[item.restaurant_id].items.push(item);
    return acc;
  }, {});

  const handleCheckout = async () => {
    setLoading(true);
    
    // 為每個餐廳建立訂單
    for (const [restaurantId, group] of Object.entries(groupedCart)) {
      const orderData = {
        user_id: currentUser.user_id,
        restaurant_id: parseInt(restaurantId),
        restaurant_name: group.restaurant_name,
        items: group.items.map(item => ({
          item_id: item.item_id,
          name: item.name,
          quantity: item.quantity,
          price: item.price,
        })),
        total_price: group.items.reduce((sum, item) => sum + item.price * item.quantity, 0),
        payment_method: paymentMethod,
      };
      await api.createOrder(orderData);
    }
    
    setLoading(false);
    setCart([]);
    showToast('訂單建立成功！🎉');
    setView('orders');
  };

  return (
    <div className="animate-slideUp">
      <h2 style={{ fontSize: 32, fontWeight: 900, color: '#78350f', marginBottom: 24, textAlign: 'center' }}>
        🛒 購物車
      </h2>

      {cart.length === 0 ? (
        <div style={{
          textAlign: 'center',
          padding: 60,
          background: 'white',
          borderRadius: 24,
          boxShadow: '0 10px 40px rgba(0,0,0,0.08)',
        }}>
          <div style={{ fontSize: 80, marginBottom: 16 }}>🍽️</div>
          <p style={{ color: '#92400e', fontSize: 18 }}>購物車是空的，去逛逛餐廳吧！</p>
          <button
            onClick={() => setView('home')}
            className="btn-hover"
            style={{
              marginTop: 24,
              background: 'linear-gradient(135deg, #f59e0b, #d97706)',
              color: 'white',
              border: 'none',
              padding: '12px 32px',
              borderRadius: 25,
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            瀏覽餐廳
          </button>
        </div>
      ) : (
        <div style={{
          background: 'white',
          borderRadius: 24,
          padding: 32,
          boxShadow: '0 10px 40px rgba(0,0,0,0.08)',
        }}>
          {Object.entries(groupedCart).map(([restaurantId, group]) => (
            <div key={restaurantId} style={{ marginBottom: 24 }}>
              <h3 style={{ color: '#78350f', marginBottom: 12 }}>🏪 {group.restaurant_name}</h3>
              {group.items.map(item => (
                <div
                  key={item.item_id}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    padding: '12px 0',
                    borderBottom: '1px solid #fef3c7',
                  }}
                >
                  <div>
                    <h4 style={{ fontWeight: 600, color: '#78350f' }}>{item.name}</h4>
                    <p style={{ fontSize: 13, color: '#92400e' }}>${item.price} / 份</p>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <button
                        onClick={() => updateQty(item.item_id, -1)}
                        style={{
                          width: 32,
                          height: 32,
                          borderRadius: '50%',
                          border: '2px solid #fde68a',
                          background: 'white',
                          cursor: 'pointer',
                          fontWeight: 700,
                        }}
                      >
                        -
                      </button>
                      <span style={{ fontWeight: 700, minWidth: 24, textAlign: 'center' }}>{item.quantity}</span>
                      <button
                        onClick={() => updateQty(item.item_id, 1)}
                        style={{
                          width: 32,
                          height: 32,
                          borderRadius: '50%',
                          border: '2px solid #fde68a',
                          background: 'white',
                          cursor: 'pointer',
                          fontWeight: 700,
                        }}
                      >
                        +
                      </button>
                    </div>
                    <span style={{ fontWeight: 700, color: '#d97706', minWidth: 60, textAlign: 'right' }}>
                      ${item.price * item.quantity}
                    </span>
                    <button
                      onClick={() => removeItem(item.item_id)}
                      style={{
                        background: '#fee2e2',
                        border: 'none',
                        padding: '6px 12px',
                        borderRadius: 10,
                        cursor: 'pointer',
                        color: '#dc2626',
                        fontWeight: 600,
                        fontSize: 12,
                      }}
                    >
                      刪除
                    </button>
                  </div>
                </div>
              ))}
            </div>
          ))}

          {/* 付款方式 */}
          <div style={{ marginTop: 24, paddingTop: 24, borderTop: '2px solid #fef3c7' }}>
            <h4 style={{ color: '#78350f', marginBottom: 12 }}>付款方式</h4>
            <div style={{ display: 'flex', gap: 12 }}>
              {[
                { value: 'credit_card', label: '💳 信用卡' },
                { value: 'mobile_pay', label: '📱 行動支付' },
                { value: 'cash', label: '💵 現金' },
              ].map(method => (
                <button
                  key={method.value}
                  onClick={() => setPaymentMethod(method.value)}
                  style={{
                    padding: '10px 20px',
                    borderRadius: 20,
                    border: paymentMethod === method.value ? '2px solid #d97706' : '2px solid #fde68a',
                    background: paymentMethod === method.value ? '#fef3c7' : 'white',
                    cursor: 'pointer',
                    fontWeight: 600,
                  }}
                >
                  {method.label}
                </button>
              ))}
            </div>
          </div>

          {/* 總計 */}
          <div style={{
            marginTop: 24,
            paddingTop: 24,
            borderTop: '3px solid #fef3c7',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
          }}>
            <div>
              <p style={{ color: '#92400e', marginBottom: 4 }}>總計</p>
              <p style={{ fontSize: 32, fontWeight: 900, color: '#78350f' }}>${total}</p>
            </div>
            <button
              onClick={handleCheckout}
              disabled={loading}
              className="btn-hover"
              style={{
                background: 'linear-gradient(135deg, #22c55e, #16a34a)',
                color: 'white',
                border: 'none',
                padding: '16px 40px',
                borderRadius: 30,
                fontWeight: 700,
                fontSize: 18,
                cursor: loading ? 'not-allowed' : 'pointer',
                boxShadow: '0 8px 25px rgba(34,197,94,0.3)',
              }}
            >
              {loading ? '處理中...' : '確認結帳 💳'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

// ============ 訂單頁 ============
function OrdersPage({ currentUser, showToast }) {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadOrders();
  }, []);

  const loadOrders = async () => {
    setLoading(true);
    const result = await api.getUserOrders(currentUser.user_id);
    if (result.success) setOrders(result.data);
    setLoading(false);
  };

  const statusMap = {
    paid: { text: '已付款', color: '#3b82f6', bg: '#dbeafe' },
    preparing: { text: '製作中', color: '#f59e0b', bg: '#fef3c7' },
    ready: { text: '可取餐', color: '#22c55e', bg: '#dcfce7' },
    completed: { text: '已完成', color: '#6b7280', bg: '#f3f4f6' },
    cancelled: { text: '已取消', color: '#ef4444', bg: '#fee2e2' },
  };

  return (
    <div className="animate-slideUp">
      <h2 style={{ fontSize: 32, fontWeight: 900, color: '#78350f', marginBottom: 24, textAlign: 'center' }}>
        📋 我的訂單
      </h2>

      {loading ? (
        <div style={{ textAlign: 'center', padding: 60 }}>載入中...</div>
      ) : orders.length === 0 ? (
        <div style={{
          textAlign: 'center',
          padding: 60,
          background: 'white',
          borderRadius: 24,
          boxShadow: '0 10px 40px rgba(0,0,0,0.08)',
        }}>
          <div style={{ fontSize: 80, marginBottom: 16 }}>📭</div>
          <p style={{ color: '#92400e', fontSize: 18 }}>還沒有訂單，快去點餐吧！</p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          {orders.map((order, i) => (
            <div
              key={order.order_id}
              style={{
                background: 'white',
                borderRadius: 20,
                padding: 24,
                boxShadow: '0 8px 30px rgba(0,0,0,0.08)',
                animation: `slideUp 0.4s ease ${i * 0.1}s both`,
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
                <div>
                  <h3 style={{ fontWeight: 700, color: '#78350f' }}>🏪 {order.restaurant_name}</h3>
                  <p style={{ fontSize: 13, color: '#92400e' }}>
                    訂單編號: #{order.order_id} · {new Date(order.order_time).toLocaleString('zh-TW')}
                  </p>
                </div>
                <span style={{
                  background: statusMap[order.status]?.bg || '#f3f4f6',
                  color: statusMap[order.status]?.color || '#6b7280',
                  padding: '8px 16px',
                  borderRadius: 20,
                  fontWeight: 600,
                  fontSize: 14,
                }}>
                  {statusMap[order.status]?.text || order.status}
                </span>
              </div>

              {order.items && (
                <div style={{ borderTop: '1px solid #fef3c7', paddingTop: 16 }}>
                  {order.items.map(item => (
                    <div key={item.item_id} style={{ display: 'flex', justifyContent: 'space-between', padding: '4px 0' }}>
                      <span style={{ color: '#78350f' }}>{item.name} × {item.quantity}</span>
                      <span style={{ fontWeight: 600, color: '#92400e' }}>${item.price * item.quantity}</span>
                    </div>
                  ))}
                </div>
              )}

              <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                marginTop: 12,
                paddingTop: 12,
                borderTop: '2px solid #fef3c7',
              }}>
                <span style={{ fontWeight: 700, color: '#78350f' }}>總計</span>
                <span style={{ fontWeight: 700, color: '#d97706', fontSize: 18 }}>${order.total_price}</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ============ 收藏頁 ============
function FavoritesPage({ currentUser, setView, setSelectedRestaurant }) {
  const [favorites, setFavorites] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadFavorites();
  }, []);

  const loadFavorites = async () => {
    setLoading(true);
    const result = await api.getFavorites(currentUser.user_id);
    if (result.success) setFavorites(result.data);
    setLoading(false);
  };

  return (
    <div className="animate-slideUp">
      <h2 style={{ fontSize: 32, fontWeight: 900, color: '#78350f', marginBottom: 24, textAlign: 'center' }}>
        ❤️ 我的收藏
      </h2>

      {loading ? (
        <div style={{ textAlign: 'center', padding: 60 }}>載入中...</div>
      ) : favorites.length === 0 ? (
        <div style={{
          textAlign: 'center',
          padding: 60,
          background: 'white',
          borderRadius: 24,
          boxShadow: '0 10px 40px rgba(0,0,0,0.08)',
        }}>
          <div style={{ fontSize: 80, marginBottom: 16 }}>💔</div>
          <p style={{ color: '#92400e', fontSize: 18 }}>還沒有收藏的餐廳</p>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 24 }}>
          {favorites.map((r, i) => (
            <RestaurantCard 
              key={r.restaurant_id} 
              restaurant={r} 
              index={i}
              onClick={() => {
                setSelectedRestaurant(r);
                setView('restaurant');
              }}
            />
          ))}
        </div>
      )}
    </div>
  );
}

// ============ 商家總覽 ============
function MerchantDashboard({ currentUser, setView }) {
  const [restaurants, setRestaurants] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadRestaurants();
  }, []);

  const loadRestaurants = async () => {
    setLoading(true);
    const result = await api.getMerchantRestaurants(currentUser.merchant_id);
    if (result.success) setRestaurants(result.data);
    setLoading(false);
  };

  return (
    <div className="animate-slideUp">
      <h2 style={{ fontSize: 32, fontWeight: 900, color: '#78350f', marginBottom: 24, textAlign: 'center' }}>
        🏪 商家總覽
      </h2>

      {loading ? (
        <div style={{ textAlign: 'center', padding: 60 }}>載入中...</div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: 24 }}>
          {restaurants.map(r => (
            <div
              key={r.restaurant_id}
              style={{
                background: 'white',
                borderRadius: 20,
                padding: 24,
                boxShadow: '0 8px 30px rgba(0,0,0,0.08)',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 16 }}>
                <span style={{ fontSize: 48 }}>{r.image || '🏪'}</span>
                <div>
                  <h3 style={{ fontWeight: 700, color: '#78350f' }}>{r.name}</h3>
                  <p style={{ color: '#92400e', fontSize: 14 }}>⭐ {r.rating_avg} · {r.status === 'open' ? '營業中' : '休息中'}</p>
                </div>
              </div>
              <button
                onClick={() => setView('merchant-orders')}
                className="btn-hover"
                style={{
                  width: '100%',
                  padding: '12px',
                  borderRadius: 12,
                  border: 'none',
                  background: 'linear-gradient(135deg, #8b5cf6, #7c3aed)',
                  color: 'white',
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                管理訂單
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ============ 商家訂單管理 ============
function MerchantOrdersPage({ currentUser, showToast }) {
  const [restaurants, setRestaurants] = useState([]);
  const [selectedRestaurant, setSelectedRestaurant] = useState(null);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadRestaurants();
  }, []);

  const loadRestaurants = async () => {
    const result = await api.getMerchantRestaurants(currentUser.merchant_id);
    if (result.success && result.data.length > 0) {
      setRestaurants(result.data);
      setSelectedRestaurant(result.data[0]);
      loadOrders(result.data[0].restaurant_id);
    }
    setLoading(false);
  };

  const loadOrders = async (restaurantId) => {
    setLoading(true);
    const result = await api.getRestaurantOrders(restaurantId);
    if (result.success) setOrders(result.data);
    setLoading(false);
  };

  const updateStatus = async (orderId, newStatus) => {
    await api.updateOrderStatus(orderId, newStatus);
    showToast('狀態已更新');
    loadOrders(selectedRestaurant.restaurant_id);
  };

  const statusFlow = ['paid', 'preparing', 'ready', 'completed'];
  const statusMap = {
    paid: { text: '已付款', color: '#3b82f6', next: 'preparing' },
    preparing: { text: '製作中', color: '#f59e0b', next: 'ready' },
    ready: { text: '可取餐', color: '#22c55e', next: 'completed' },
    completed: { text: '已完成', color: '#6b7280', next: null },
  };

  return (
    <div className="animate-slideUp">
      <h2 style={{ fontSize: 32, fontWeight: 900, color: '#78350f', marginBottom: 24, textAlign: 'center' }}>
        📋 訂單管理
      </h2>

      {/* 餐廳選擇 */}
      {restaurants.length > 1 && (
        <div style={{ display: 'flex', gap: 12, marginBottom: 24, justifyContent: 'center' }}>
          {restaurants.map(r => (
            <button
              key={r.restaurant_id}
              onClick={() => {
                setSelectedRestaurant(r);
                loadOrders(r.restaurant_id);
              }}
              style={{
                padding: '10px 20px',
                borderRadius: 20,
                border: selectedRestaurant?.restaurant_id === r.restaurant_id ? '2px solid #7c3aed' : '2px solid #e5e7eb',
                background: selectedRestaurant?.restaurant_id === r.restaurant_id ? '#ede9fe' : 'white',
                cursor: 'pointer',
                fontWeight: 600,
              }}
            >
              {r.name}
            </button>
          ))}
        </div>
      )}

      {loading ? (
        <div style={{ textAlign: 'center', padding: 60 }}>載入中...</div>
      ) : orders.length === 0 ? (
        <div style={{
          textAlign: 'center',
          padding: 60,
          background: 'white',
          borderRadius: 24,
        }}>
          <p style={{ color: '#92400e', fontSize: 18 }}>目前沒有訂單</p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {orders.map(order => (
            <div
              key={order.order_id}
              style={{
                background: 'white',
                borderRadius: 16,
                padding: 20,
                boxShadow: '0 4px 20px rgba(0,0,0,0.08)',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <p style={{ fontWeight: 700, color: '#78350f' }}>訂單 #{order.order_id}</p>
                  <p style={{ fontSize: 13, color: '#92400e' }}>
                    {new Date(order.order_time).toLocaleString('zh-TW')}
                  </p>
                  {order.items && (
                    <p style={{ fontSize: 13, color: '#6b7280', marginTop: 4 }}>
                      {order.items.map(i => `${i.name} ×${i.quantity}`).join(', ')}
                    </p>
                  )}
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <span style={{ fontWeight: 700, color: '#d97706' }}>${order.total_price}</span>
                  <span style={{
                    background: statusMap[order.status]?.color || '#6b7280',
                    color: 'white',
                    padding: '6px 14px',
                    borderRadius: 16,
                    fontSize: 13,
                    fontWeight: 600,
                  }}>
                    {statusMap[order.status]?.text || order.status}
                  </span>
                  {statusMap[order.status]?.next && (
                    <button
                      onClick={() => updateStatus(order.order_id, statusMap[order.status].next)}
                      className="btn-hover"
                      style={{
                        background: 'linear-gradient(135deg, #22c55e, #16a34a)',
                        color: 'white',
                        border: 'none',
                        padding: '8px 16px',
                        borderRadius: 16,
                        fontWeight: 600,
                        cursor: 'pointer',
                        fontSize: 13,
                      }}
                    >
                      → {statusMap[statusMap[order.status].next]?.text}
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
