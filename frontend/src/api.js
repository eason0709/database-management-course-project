/**
 * MiniEats API 服務層
 * 
 * 設定 USE_MOCK = true 時使用假資料（獨立運行）
 * 設定 USE_MOCK = false 時連接後端 API
 */

// ============ 設定 ============
const USE_MOCK = false;  // false = 連接真實後端，true = 使用假資料
const API_BASE = 'http://localhost:5000/api';

// ============ 假資料 ============
const mockData = {
  categories: [
    { category_id: 1, name: '中式', description: '中華料理、麵食、小吃' },
    { category_id: 2, name: '日式', description: '日本料理、壽司、拉麵' },
    { category_id: 3, name: '西式', description: '牛排、義大利麵、漢堡' },
    { category_id: 4, name: '飲品', description: '手搖飲、咖啡、果汁' },
    { category_id: 5, name: '甜點', description: '蛋糕、冰品、甜食' },
  ],
  
  restaurants: [
    { restaurant_id: 1, name: '阿婆麵攤', category_id: 1, category_name: '中式', rating_avg: 4.3, status: 'open', address: '台北市大安區羅斯福路四段1號', phone: '02-23456789', open_hour: '11:00-21:00', image: '🍜' },
    { restaurant_id: 2, name: '小林壽司', category_id: 2, category_name: '日式', rating_avg: 4.5, status: 'open', address: '台北市大安區復興南路二段10號', phone: '02-27654321', open_hour: '11:30-21:30', image: '🍣' },
    { restaurant_id: 3, name: '牛伯牛排', category_id: 3, category_name: '西式', rating_avg: 4.7, status: 'open', address: '台北市中正區南海路20號', phone: '02-23987654', open_hour: '11:00-21:00', image: '🥩' },
    { restaurant_id: 4, name: '茶語時光', category_id: 4, category_name: '飲品', rating_avg: 4.8, status: 'open', address: '台北市大安區新生南路三段15號', phone: '02-23698741', open_hour: '09:00-22:00', image: '🧋' },
    { restaurant_id: 5, name: '甜心工坊', category_id: 5, category_name: '甜點', rating_avg: 4.6, status: 'open', address: '台北市中山區民生東路一段12號', phone: '02-25147896', open_hour: '12:00-20:00', image: '🍰' },
    { restaurant_id: 6, name: '四川麻辣', category_id: 1, category_name: '中式', rating_avg: 4.4, status: 'open', address: '台北市信義區松仁路8號', phone: '02-27894561', open_hour: '11:00-22:00', image: '🌶️' },
    { restaurant_id: 7, name: '大和食堂', category_id: 2, category_name: '日式', rating_avg: 4.5, status: 'open', address: '台北市松山區八德路四段22號', phone: '02-27561234', open_hour: '11:00-21:30', image: '🍱' },
    { restaurant_id: 8, name: '美式漢堡', category_id: 3, category_name: '西式', rating_avg: 4.1, status: 'open', address: '台北市內湖區成功路三段18號', phone: '02-27893456', open_hour: '10:00-22:00', image: '🍔' },
  ],
  
  menus: {
    1: [
      { item_id: 101, name: '紅燒牛肉麵', description: '半筋半肉大碗', price: 130, item_category: 'main', availability: true },
      { item_id: 102, name: '乾拌麵', description: '蔥油香拌', price: 60, item_category: 'main', availability: true },
      { item_id: 103, name: '滷味拼盤', description: '豆干+海帶+米血', price: 80, item_category: 'side', availability: true },
      { item_id: 104, name: '貢丸湯', description: '手工貢丸', price: 35, item_category: 'side', availability: true },
    ],
    2: [
      { item_id: 201, name: '綜合生魚片', description: '鮭魚+鮪魚+旗魚', price: 320, item_category: 'main', availability: true },
      { item_id: 202, name: '鰻魚丼', description: '蒲燒鰻魚飯', price: 220, item_category: 'main', availability: true },
      { item_id: 203, name: '炸蝦天婦羅', description: '酥脆炸蝦6隻', price: 150, item_category: 'side', availability: true },
    ],
    3: [
      { item_id: 301, name: '經典牛排套餐', description: '7oz菲力+濃湯+飲料', price: 280, item_category: 'main', availability: true },
      { item_id: 302, name: '香煎雞腿排', description: '附薯條與沙拉', price: 180, item_category: 'main', availability: true },
      { item_id: 303, name: '黑胡椒豬排', description: '經典口味', price: 160, item_category: 'main', availability: true },
    ],
    4: [
      { item_id: 401, name: '黑糖珍珠鮮奶', description: '手炒黑糖', price: 65, item_category: 'drinks', availability: true },
      { item_id: 402, name: '四季春茶', description: '清香回甘', price: 35, item_category: 'drinks', availability: true },
      { item_id: 403, name: '芒果冰沙', description: '季節限定', price: 75, item_category: 'drinks', availability: true },
    ],
    5: [
      { item_id: 501, name: '草莓蛋糕', description: '新鮮草莓', price: 120, item_category: 'dessert', availability: true },
      { item_id: 502, name: '巧克力熔岩', description: '濃郁巧克力', price: 140, item_category: 'dessert', availability: true },
      { item_id: 503, name: '起司蛋糕', description: '紐約風格', price: 110, item_category: 'dessert', availability: true },
    ],
    6: [
      { item_id: 601, name: '麻辣鍋', description: '四川麻辣湯底', price: 350, item_category: 'main', availability: true },
      { item_id: 602, name: '酸菜魚', description: '酸菜魚片', price: 280, item_category: 'main', availability: true },
    ],
    7: [
      { item_id: 701, name: '親子丼', description: '滑嫩雞肉蛋', price: 150, item_category: 'main', availability: true },
      { item_id: 702, name: '豬排丼', description: '酥脆豬排', price: 160, item_category: 'main', availability: true },
    ],
    8: [
      { item_id: 801, name: '經典牛肉堡', description: '安格斯牛肉', price: 150, item_category: 'main', availability: true },
      { item_id: 802, name: '培根起司堡', description: '培根+起司', price: 170, item_category: 'main', availability: true },
    ],
  },
  
  users: [
    { user_id: 1, name: '測試使用者', mail: 'user@test.com', phone: '0912345678', address: '台北市大安區' },
  ],
  
  merchants: [
    { merchant_id: 1, name: '王老闆', mail: 'merchant@test.com', restaurants: [1, 6] },
  ],
  
  orders: [],
  reviews: {},
  favorites: [],
};

// 模擬延遲
const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));

// ============ API 函數 ============

// 通用 API 請求
async function apiRequest(endpoint, options = {}) {
  if (USE_MOCK) {
    await delay(200); // 模擬網路延遲
    return mockHandler(endpoint, options);
  }
  
  const response = await fetch(`${API_BASE}${endpoint}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
    body: options.body ? JSON.stringify(options.body) : undefined,
  });
  return response.json();
}

// Mock 處理器
function mockHandler(endpoint, options) {
  const method = options.method || 'GET';
  const body = options.body;
  
  // 分類
  if (endpoint === '/categories') {
    return { success: true, data: mockData.categories };
  }
  
  // 餐廳列表
  if (endpoint === '/restaurants') {
    let restaurants = [...mockData.restaurants];
    const params = new URLSearchParams(options.params || '');
    
    if (params.get('category')) {
      const catId = parseInt(params.get('category'));
      restaurants = restaurants.filter(r => r.category_id === catId);
    }
    if (params.get('keyword')) {
      const keyword = params.get('keyword').toLowerCase();
      restaurants = restaurants.filter(r => 
        r.name.toLowerCase().includes(keyword) || 
        r.category_name.toLowerCase().includes(keyword)
      );
    }
    return { success: true, data: restaurants };
  }
  
  // 單一餐廳
  if (endpoint.match(/^\/restaurants\/\d+$/)) {
    const id = parseInt(endpoint.split('/')[2]);
    const restaurant = mockData.restaurants.find(r => r.restaurant_id === id);
    return restaurant 
      ? { success: true, data: restaurant }
      : { success: false, message: '餐廳不存在' };
  }
  
  // 餐廳菜單
  if (endpoint.match(/^\/restaurants\/\d+\/menu$/)) {
    const id = parseInt(endpoint.split('/')[2]);
    return { success: true, data: mockData.menus[id] || [] };
  }
  
  // 餐廳評價
  if (endpoint.match(/^\/restaurants\/\d+\/reviews$/)) {
    const id = parseInt(endpoint.split('/')[2]);
    return { success: true, data: mockData.reviews[id] || [] };
  }
  
  // 使用者登入
  if (endpoint === '/user/login' && method === 'POST') {
    if (body.email === 'user@test.com' && body.password === '123456') {
      return { success: true, data: { user_id: 1, name: '測試使用者', role: 'user' } };
    }
    return { success: false, message: '帳號或密碼錯誤' };
  }
  
  // 使用者註冊
  if (endpoint === '/user/register' && method === 'POST') {
    const newUser = { user_id: Date.now(), ...body, role: 'user' };
    return { success: true, data: newUser, message: '註冊成功' };
  }
  
  // 商家登入
  if (endpoint === '/merchant/login' && method === 'POST') {
    if (body.email === 'merchant@test.com' && body.password === '123456') {
      return { success: true, data: { merchant_id: 1, name: '王老闆', role: 'merchant' } };
    }
    return { success: false, message: '帳號或密碼錯誤' };
  }
  
  // 建立訂單
  if (endpoint === '/orders' && method === 'POST') {
    const order = {
      order_id: Date.now(),
      ...body,
      status: 'paid',
      order_time: new Date().toISOString(),
    };
    mockData.orders.unshift(order);
    return { success: true, data: order, message: '訂單建立成功' };
  }
  
  // 使用者訂單
  if (endpoint.match(/^\/orders\/user\/\d+$/)) {
    const userId = parseInt(endpoint.split('/')[3]);
    const orders = mockData.orders.filter(o => o.user_id === userId);
    return { success: true, data: orders };
  }
  
  // 新增評價
  if (endpoint === '/reviews' && method === 'POST') {
    const { restaurant_id, rating, comment, user_id } = body;
    if (!mockData.reviews[restaurant_id]) {
      mockData.reviews[restaurant_id] = [];
    }
    mockData.reviews[restaurant_id].unshift({
      review_id: Date.now(),
      user_id,
      user_name: '使用者',
      rating,
      comment,
      review_time: new Date().toISOString(),
    });
    return { success: true, message: '評價已送出' };
  }
  
  // 收藏
  if (endpoint === '/favorites' && method === 'POST') {
    mockData.favorites.push(body);
    return { success: true, message: '已加入收藏' };
  }
  
  if (endpoint.match(/^\/favorites\/\d+$/)) {
    const userId = parseInt(endpoint.split('/')[2]);
    const favIds = mockData.favorites.filter(f => f.user_id === userId).map(f => f.restaurant_id);
    const restaurants = mockData.restaurants.filter(r => favIds.includes(r.restaurant_id));
    return { success: true, data: restaurants };
  }
  
  // 商家餐廳
  if (endpoint.match(/^\/merchant\/\d+\/restaurants$/)) {
    const merchantId = parseInt(endpoint.split('/')[2]);
    const merchant = mockData.merchants.find(m => m.merchant_id === merchantId);
    if (merchant) {
      const restaurants = mockData.restaurants.filter(r => merchant.restaurants.includes(r.restaurant_id));
      return { success: true, data: restaurants };
    }
    return { success: true, data: [] };
  }
  
  // 餐廳訂單（商家用）
  if (endpoint.match(/^\/orders\/restaurant\/\d+$/)) {
    const restaurantId = parseInt(endpoint.split('/')[3]);
    const orders = mockData.orders.filter(o => o.restaurant_id === restaurantId);
    return { success: true, data: orders };
  }
  
  // 更新訂單狀態
  if (endpoint.match(/^\/orders\/\d+\/status$/) && method === 'PUT') {
    const orderId = parseInt(endpoint.split('/')[2]);
    const order = mockData.orders.find(o => o.order_id === orderId);
    if (order) {
      order.status = body.status;
      return { success: true, message: '狀態已更新' };
    }
    return { success: false, message: '訂單不存在' };
  }
  
  return { success: false, message: '未知的 API 端點' };
}

// ============ 匯出 API 函數 ============

export const api = {
  // 分類
  getCategories: () => apiRequest('/categories'),
  
  // 餐廳
  getRestaurants: (params) => apiRequest('/restaurants', { params }),
  getRestaurant: (id) => apiRequest(`/restaurants/${id}`),
  getMenu: (restaurantId) => apiRequest(`/restaurants/${restaurantId}/menu`),
  getReviews: (restaurantId) => apiRequest(`/restaurants/${restaurantId}/reviews`),
  
  // 使用者
  login: (email, password) => apiRequest('/user/login', { method: 'POST', body: { email, password } }),
  register: (data) => apiRequest('/user/register', { method: 'POST', body: data }),
  
  // 商家
  merchantLogin: (email, password) => apiRequest('/merchant/login', { method: 'POST', body: { email, password } }),
  getMerchantRestaurants: (merchantId) => apiRequest(`/merchant/${merchantId}/restaurants`),
  getRestaurantOrders: (restaurantId) => apiRequest(`/orders/restaurant/${restaurantId}`),
  updateOrderStatus: (orderId, status) => apiRequest(`/orders/${orderId}/status`, { method: 'PUT', body: { status } }),
  
  // 訂單
  createOrder: (data) => apiRequest('/orders', { method: 'POST', body: data }),
  getUserOrders: (userId) => apiRequest(`/orders/user/${userId}`),
  
  // 評價
  createReview: (data) => apiRequest('/reviews', { method: 'POST', body: data }),
  
  // 收藏
  addFavorite: (userId, restaurantId) => apiRequest('/favorites', { method: 'POST', body: { user_id: userId, restaurant_id: restaurantId } }),
  getFavorites: (userId) => apiRequest(`/favorites/${userId}`),
};

export default api;
