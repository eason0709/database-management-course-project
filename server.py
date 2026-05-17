"""
MiniEats - 後端伺服器 (Flask)
提供 REST API 給前端使用（CLI + React 網頁）
"""
from flask import Flask, request, jsonify
from flask_cors import CORS
import db
import mongo
import hashlib
import os

app = Flask(__name__)
app.config['JSON_AS_ASCII'] = False  # 支援中文
CORS(app)  # 允許跨域請求（讓 React 前端可以連接）

def hash_password(password):
    """密碼雜湊"""
    return hashlib.sha256(password.encode()).hexdigest()

def success(data=None, message="成功"):
    return jsonify({'success': True, 'message': message, 'data': data})

def error(message, code=400):
    return jsonify({'success': False, 'message': message, 'data': None}), code

# ====================
# 使用者 API
# ====================

@app.route('/api/user/register', methods=['POST'])
def register():
    """使用者註冊"""
    data = request.json
    required = ['name', 'email', 'password', 'phone', 'address']
    if not all(k in data for k in required):
        return error("缺少必要欄位")
    
    if db.get_user_by_email(data['email']):
        return error("此 Email 已被註冊")
    
    user_id = db.create_user(
        data['name'], data['email'], hash_password(data['password']),
        data['phone'], data['address']
    )
    return success({'user_id': user_id}, "註冊成功")

@app.route('/api/user/login', methods=['POST'])
def login():
    """使用者登入"""
    data = request.json
    user = db.get_user_by_email(data.get('email'))
    if not user or user['password'] != hash_password(data.get('password', '')):
        return error("帳號或密碼錯誤", 401)
    
    # 簡化版：直接回傳 user_id（實務上應該用 JWT）
    return success({
        'user_id': user['user_id'],
        'name': user['name'],
        'role': 'user'
    }, "登入成功")

@app.route('/api/user/<int:user_id>', methods=['GET'])
def get_user(user_id):
    """取得使用者資訊"""
    user = db.get_user_by_id(user_id)
    if not user:
        return error("使用者不存在", 404)
    del user['password']
    return success(user)

# ====================
# 商家 API
# ====================

@app.route('/api/merchant/login', methods=['POST'])
def merchant_login():
    """商家登入"""
    data = request.json
    merchant = db.get_merchant_by_email(data.get('email'))
    if not merchant or merchant['password'] != data.get('password'):
        return error("帳號或密碼錯誤", 401)

    return success({
        'merchant_id': merchant['merchant_id'],
        'name': merchant['name'],
        'role': 'merchant'
    }, "登入成功")

@app.route('/api/merchant/<int:merchant_id>/restaurants', methods=['GET'])
def get_merchant_restaurants(merchant_id):
    """取得商家的餐廳列表"""
    restaurants = db.get_merchant_restaurants(merchant_id)
    return success(restaurants)

# ====================
# 餐廳 API
# ====================

@app.route('/api/restaurants', methods=['GET'])
def list_restaurants():
    """列出所有餐廳"""
    category_id = request.args.get('category')
    keyword = request.args.get('keyword')
    user_id = request.args.get('user_id')
    
    if keyword:
        restaurants = db.search_restaurants(keyword)
        # 記錄搜尋行為到 MongoDB
        if user_id:
            mongo.log_search(int(user_id), keyword, len(restaurants))
    elif category_id:
        restaurants = db.get_restaurants_by_category(int(category_id))
    else:
        restaurants = db.get_all_restaurants()
    
    return success(restaurants)

@app.route('/api/restaurants/<int:restaurant_id>', methods=['GET'])
def get_restaurant(restaurant_id):
    """取得餐廳詳情"""
    user_id = request.args.get('user_id')
    restaurant = db.get_restaurant_by_id(restaurant_id)
    if not restaurant:
        return error("餐廳不存在", 404)
    
    # 記錄瀏覽行為到 MongoDB
    if user_id:
        mongo.log_view(int(user_id), restaurant_id, restaurant['name'])
    
    return success(restaurant)

@app.route('/api/restaurants/<int:restaurant_id>/status', methods=['PUT'])
def update_restaurant_status(restaurant_id):
    """更新餐廳營業狀態（商家用）"""
    data = request.json
    status = data.get('status')
    if status not in ['open', 'closed']:
        return error("無效的狀態")
    
    db.update_restaurant_status(restaurant_id, status)
    return success(message="狀態已更新")

# ====================
# 菜單 API
# ====================

@app.route('/api/restaurants/<int:restaurant_id>/menu', methods=['GET'])
def get_menu(restaurant_id):
    """取得餐廳菜單"""
    menu = db.get_menu_by_restaurant(restaurant_id)
    return success(menu)

@app.route('/api/restaurants/<int:restaurant_id>/menu', methods=['POST'])
def add_menu_item(restaurant_id):
    """新增菜單項目（商家用）"""
    data = request.json
    required = ['name', 'price']
    if not all(k in data for k in required):
        return error("缺少必要欄位")
    
    item_id = db.create_menu_item(
        restaurant_id, data['name'], data.get('description', ''),
        data['price'], data.get('category', 'main')
    )
    return success({'item_id': item_id}, "餐點已新增")

@app.route('/api/menu/<int:item_id>', methods=['PUT'])
def update_menu(item_id):
    """更新菜單項目（商家用）"""
    data = request.json
    item = db.get_menu_item(item_id)
    if not item:
        return error("餐點不存在", 404)
    
    db.update_menu_item(
        item_id,
        data.get('name', item['name']),
        data.get('description', item['description']),
        data.get('price', item['price']),
        data.get('availability', item['availability'])
    )
    return success(message="餐點已更新")

# ====================
# 訂單 API
# ====================

@app.route('/api/orders', methods=['POST'])
def create_order():
    """建立訂單"""
    data = request.json
    required = ['user_id', 'restaurant_id', 'items', 'payment_method']
    if not all(k in data for k in required):
        return error("缺少必要欄位")
    
    items = data['items']  # [{'item_id': 1, 'quantity': 2}, ...]
    if not items:
        return error("訂單不能為空")
    
    # 計算總金額
    total = 0
    for item in items:
        menu_item = db.get_menu_item(item['item_id'])
        if not menu_item:
            return error(f"餐點 {item['item_id']} 不存在")
        if not menu_item['availability']:
            return error(f"餐點 {menu_item['name']} 目前無法供應")
        item['unit_price'] = menu_item['price']
        total += menu_item['price'] * item['quantity']
    
    # 建立訂單（使用交易）
    try:
        order_id = db.create_order(
            data['user_id'], data['restaurant_id'], total, data.get('note')
        )
        
        for item in items:
            db.add_order_detail(
                order_id, item['item_id'], item['quantity'],
                item['unit_price'], item.get('note')
            )
        
        db.create_payment(order_id, data['payment_method'])
        
        return success({
            'order_id': order_id,
            'total_price': total
        }, "訂單建立成功")
    except Exception as e:
        return error(f"訂單建立失敗: {str(e)}", 500)

@app.route('/api/orders/user/<int:user_id>', methods=['GET'])
def get_user_orders(user_id):
    """取得使用者訂單"""
    orders = db.get_user_orders(user_id)
    return success(orders)

@app.route('/api/orders/<int:order_id>', methods=['GET'])
def get_order_detail(order_id):
    """取得訂單詳情"""
    details = db.get_order_details(order_id)
    return success(details)

@app.route('/api/orders/restaurant/<int:restaurant_id>', methods=['GET'])
def get_restaurant_orders(restaurant_id):
    """取得餐廳訂單（商家用）"""
    status = request.args.get('status')
    orders = db.get_restaurant_orders(restaurant_id, status)
    return success(orders)

@app.route('/api/orders/<int:order_id>/status', methods=['PUT'])
def update_order_status(order_id):
    """更新訂單狀態（商家用）"""
    data = request.json
    status = data.get('status')
    valid_status = ['paid', 'preparing', 'ready', 'completed', 'cancelled']
    if status not in valid_status:
        return error("無效的狀態")
    
    db.update_order_status(order_id, status)
    return success(message=f"訂單狀態已更新為 {status}")

# ====================
# 評價 API
# ====================

@app.route('/api/reviews', methods=['POST'])
def create_review():
    """新增評價"""
    data = request.json
    required = ['user_id', 'restaurant_id', 'rating']
    if not all(k in data for k in required):
        return error("缺少必要欄位")
    
    if not 1 <= data['rating'] <= 5:
        return error("評分須介於 1-5")
    
    try:
        review_id = db.create_review(
            data['user_id'], data['restaurant_id'],
            data['rating'], data.get('comment', '')
        )
        return success({'review_id': review_id}, "評價已送出")
    except Exception as e:
        if 'unique' in str(e).lower():
            return error("您已評價過此餐廳")
        return error(f"評價失敗: {str(e)}", 500)

@app.route('/api/restaurants/<int:restaurant_id>/reviews', methods=['GET'])
def get_reviews(restaurant_id):
    """取得餐廳評價"""
    reviews = db.get_restaurant_reviews(restaurant_id)
    return success(reviews)

# ====================
# 收藏 API
# ====================

@app.route('/api/favorites', methods=['POST'])
def add_favorite():
    """收藏餐廳"""
    data = request.json
    db.add_favorite(data['user_id'], data['restaurant_id'])
    return success(message="已加入收藏")

@app.route('/api/favorites', methods=['DELETE'])
def remove_favorite():
    """取消收藏"""
    data = request.json
    db.remove_favorite(data['user_id'], data['restaurant_id'])
    return success(message="已取消收藏")

@app.route('/api/favorites/<int:user_id>', methods=['GET'])
def get_favorites(user_id):
    """取得收藏列表"""
    favorites = db.get_user_favorites(user_id)
    return success(favorites)

# ====================
# 分類 API
# ====================

@app.route('/api/categories', methods=['GET'])
def get_categories():
    """取得所有分類"""
    categories = db.get_all_categories()
    return success(categories)

# ====================
# 分析 API（資料分析師 / 商家）
# ====================

@app.route('/api/analytics/popular-items', methods=['GET'])
def popular_items():
    """熱門餐點"""
    restaurant_id = request.args.get('restaurant_id')
    limit = int(request.args.get('limit', 10))
    
    if restaurant_id:
        items = db.get_popular_items(int(restaurant_id), limit)
    else:
        items = db.get_popular_items(limit=limit)
    return success(items)

@app.route('/api/analytics/revenue/<int:restaurant_id>', methods=['GET'])
def revenue(restaurant_id):
    """營收統計"""
    start = request.args.get('start', '2024-01-01')
    end = request.args.get('end', '2024-12-31')
    data = db.get_revenue_by_date(restaurant_id, start, end)
    return success(data)

@app.route('/api/analytics/peak-hours', methods=['GET'])
def peak_hours():
    """尖峰時段"""
    restaurant_id = request.args.get('restaurant_id')
    if restaurant_id:
        data = db.get_peak_hours(int(restaurant_id))
    else:
        data = db.get_peak_hours()
    return success(data)

@app.route('/api/analytics/category-stats', methods=['GET'])
def category_stats():
    """分類統計"""
    data = db.get_category_stats()
    return success(data)

@app.route('/api/analytics/top-users', methods=['GET'])
def top_users():
    """VIP 使用者"""
    data = db.get_user_order_stats()
    return success(data)

# ====================
# MongoDB 分析 API
# ====================

@app.route('/api/analytics/search-trends', methods=['GET'])
def search_trends():
    """搜尋趨勢"""
    days = int(request.args.get('days', 7))
    data = mongo.get_search_trends(days)
    return success(data)

@app.route('/api/analytics/popular-searches', methods=['GET'])
def popular_searches():
    """熱門搜尋"""
    limit = int(request.args.get('limit', 10))
    data = mongo.get_popular_searches(limit)
    return success(data)

@app.route('/api/analytics/most-viewed', methods=['GET'])
def most_viewed():
    """最多瀏覽餐廳"""
    limit = int(request.args.get('limit', 10))
    data = mongo.get_most_viewed_restaurants(limit)
    return success(data)

@app.route('/api/analytics/user-behavior/<int:user_id>', methods=['GET'])
def user_behavior(user_id):
    """使用者行為分析"""
    data = mongo.get_user_behavior_summary(user_id)
    return success(data)

# ====================
# 健康檢查
# ====================

@app.route('/api/health', methods=['GET'])
def health():
    return success(message="MiniEats Server is running")

# ====================
# 啟動伺服器
# ====================

if __name__ == '__main__':
    print("=" * 50)
    print("MiniEats 後端伺服器")
    print("=" * 50)
    
    # 初始化資料庫連接
    db.init_pool()
    mongo.init_mongo()
    
    try:
        host = os.getenv('HOST', '0.0.0.0')
        port = int(os.getenv('PORT', 5000))
        print(f"伺服器啟動於 http://{host}:{port}")
        app.run(host=host, port=port, debug=True, threaded=True)
    finally:
        db.close_pool()
        mongo.close_mongo()
