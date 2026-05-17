"""
MiniEats - PostgreSQL 資料庫連接模組
"""
import psycopg2
from psycopg2 import pool
from contextlib import contextmanager
import os

# 資料庫設定
DB_CONFIG = {
    'host': 'localhost',
    'port': '5432',
    'database': 'minieats',
    'user': 'postgres',
    'password': 'eason9487',  # 改成你的 PostgreSQL 密碼
}
# 連接池
connection_pool = None

def init_pool(minconn=1, maxconn=10):
    """初始化連接池"""
    global connection_pool
    connection_pool = pool.ThreadedConnectionPool(minconn, maxconn, **DB_CONFIG)
    print(f"[DB] 連接池已初始化 (min={minconn}, max={maxconn})")

def close_pool():
    """關閉連接池"""
    global connection_pool
    if connection_pool:
        connection_pool.closeall()
        print("[DB] 連接池已關閉")

@contextmanager
def get_connection():
    """從連接池取得連接"""
    conn = connection_pool.getconn()
    try:
        yield conn
    finally:
        connection_pool.putconn(conn)

@contextmanager
def get_cursor(commit=True):
    """取得 cursor，自動處理 commit/rollback"""
    with get_connection() as conn:
        cursor = conn.cursor()
        try:
            yield cursor
            if commit:
                conn.commit()
        except Exception as e:
            conn.rollback()
            raise e
        finally:
            cursor.close()

def execute_query(sql, params=None, fetch=True):
    """執行查詢並返回結果"""
    with get_cursor(commit=False) as cursor:
        cursor.execute(sql, params)
        if fetch:
            columns = [desc[0] for desc in cursor.description]
            rows = cursor.fetchall()
            return [dict(zip(columns, row)) for row in rows]
        return None

def execute_one(sql, params=None):
    """執行查詢並返回單一結果"""
    with get_cursor(commit=False) as cursor:
        cursor.execute(sql, params)
        if cursor.description:
            columns = [desc[0] for desc in cursor.description]
            row = cursor.fetchone()
            return dict(zip(columns, row)) if row else None
        return None

def execute_insert(sql, params=None, returning=True):
    """執行插入並返回新增的 ID"""
    with get_cursor(commit=True) as cursor:
        cursor.execute(sql, params)
        if returning and cursor.description:
            return cursor.fetchone()[0]
        return None

def execute_update(sql, params=None):
    """執行更新/刪除，返回影響的行數"""
    with get_cursor(commit=True) as cursor:
        cursor.execute(sql, params)
        return cursor.rowcount

# ====================
# 業務邏輯函數
# ====================

# --- 使用者相關 ---
def get_user_by_email(email):
    return execute_one("SELECT * FROM \"user\" WHERE mail = %s AND status = TRUE", (email,))

def get_user_by_id(user_id):
    return execute_one("SELECT * FROM \"user\" WHERE user_id = %s", (user_id,))

def create_user(name, email, password, phone, address):
    return execute_insert(
        """INSERT INTO "user" (name, mail, password, phone, address) 
           VALUES (%s, %s, %s, %s, %s) RETURNING user_id""",
        (name, email, password, phone, address)
    )

def update_user_password(user_id, new_password):
    return execute_update(
        "UPDATE \"user\" SET password = %s WHERE user_id = %s",
        (new_password, user_id)
    )

# --- 商家相關 ---
def get_merchant_by_email(email):
    return execute_one("SELECT * FROM merchant WHERE mail = %s", (email,))

def get_merchant_by_id(merchant_id):
    return execute_one("SELECT * FROM merchant WHERE merchant_id = %s", (merchant_id,))

# --- 餐廳相關 ---
def get_all_restaurants():
    return execute_query(
        """SELECT r.*, c.name as category_name 
           FROM restaurant r 
           LEFT JOIN category c ON r.category_id = c.category_id 
           WHERE r.status = 'open' 
           ORDER BY r.rating_avg DESC"""
    )

def get_restaurant_by_id(restaurant_id):
    return execute_one(
        """SELECT r.*, c.name as category_name 
           FROM restaurant r 
           LEFT JOIN category c ON r.category_id = c.category_id 
           WHERE r.restaurant_id = %s""",
        (restaurant_id,)
    )

def get_restaurants_by_category(category_id):
    return execute_query(
        """SELECT r.*, c.name as category_name 
           FROM restaurant r 
           LEFT JOIN category c ON r.category_id = c.category_id 
           WHERE r.category_id = %s AND r.status = 'open' 
           ORDER BY r.rating_avg DESC""",
        (category_id,)
    )

def search_restaurants(keyword):
    return execute_query(
        """SELECT r.*, c.name as category_name 
           FROM restaurant r 
           LEFT JOIN category c ON r.category_id = c.category_id 
           WHERE (r.name ILIKE %s OR c.name ILIKE %s) AND r.status = 'open' 
           ORDER BY r.rating_avg DESC""",
        (f'%{keyword}%', f'%{keyword}%')
    )

def get_merchant_restaurants(merchant_id):
    return execute_query(
        "SELECT * FROM restaurant WHERE merchant_id = %s ORDER BY created_at DESC",
        (merchant_id,)
    )

def update_restaurant_status(restaurant_id, status):
    return execute_update(
        "UPDATE restaurant SET status = %s WHERE restaurant_id = %s",
        (status, restaurant_id)
    )

# --- 菜單相關 ---
def get_menu_by_restaurant(restaurant_id):
    return execute_query(
        "SELECT * FROM menu WHERE restaurant_id = %s AND availability = TRUE ORDER BY item_category, price",
        (restaurant_id,)
    )

def get_menu_item(item_id):
    return execute_one("SELECT * FROM menu WHERE item_id = %s", (item_id,))

def create_menu_item(restaurant_id, name, description, price, category):
    return execute_insert(
        """INSERT INTO menu (restaurant_id, name, description, price, item_category) 
           VALUES (%s, %s, %s, %s, %s) RETURNING item_id""",
        (restaurant_id, name, description, price, category)
    )

def update_menu_item(item_id, name, description, price, availability):
    return execute_update(
        "UPDATE menu SET name = %s, description = %s, price = %s, availability = %s WHERE item_id = %s",
        (name, description, price, availability, item_id)
    )

# --- 訂單相關 ---
def create_order(user_id, restaurant_id, total_price, note=None):
    return execute_insert(
        """INSERT INTO "order" (user_id, restaurant_id, total_price, note) 
           VALUES (%s, %s, %s, %s) RETURNING order_id""",
        (user_id, restaurant_id, total_price, note)
    )

def add_order_detail(order_id, item_id, quantity, unit_price, note=None):
    with get_cursor(commit=True) as cursor:
        cursor.execute(
            """INSERT INTO order_detail (order_id, item_id, quantity, unit_price, note) 
               VALUES (%s, %s, %s, %s, %s)""",
            (order_id, item_id, quantity, unit_price, note)
        )

def create_payment(order_id, method):
    return execute_insert(
        "INSERT INTO payment (order_id, method) VALUES (%s, %s) RETURNING payment_id",
        (order_id, method)
    )

def get_user_orders(user_id):
    return execute_query(
        """SELECT o.*, r.name as restaurant_name 
           FROM "order" o 
           JOIN restaurant r ON o.restaurant_id = r.restaurant_id 
           WHERE o.user_id = %s 
           ORDER BY o.order_time DESC""",
        (user_id,)
    )

def get_order_details(order_id):
    return execute_query(
        """SELECT od.*, m.name as item_name 
           FROM order_detail od 
           JOIN menu m ON od.item_id = m.item_id 
           WHERE od.order_id = %s""",
        (order_id,)
    )

def get_restaurant_orders(restaurant_id, status=None):
    if status:
        return execute_query(
            """SELECT o.*, u.name as user_name, u.phone as user_phone, u.address as user_address
               FROM "order" o 
               JOIN "user" u ON o.user_id = u.user_id 
               WHERE o.restaurant_id = %s AND o.status = %s 
               ORDER BY o.order_time DESC""",
            (restaurant_id, status)
        )
    return execute_query(
        """SELECT o.*, u.name as user_name, u.phone as user_phone, u.address as user_address
           FROM "order" o 
           JOIN "user" u ON o.user_id = u.user_id 
           WHERE o.restaurant_id = %s 
           ORDER BY o.order_time DESC 
           LIMIT 50""",
        (restaurant_id,)
    )

def update_order_status(order_id, status):
    return execute_update(
        "UPDATE \"order\" SET status = %s WHERE order_id = %s",
        (status, order_id)
    )

# --- 評價相關 ---
def create_review(user_id, restaurant_id, rating, comment):
    review_id = execute_insert(
        """INSERT INTO review (user_id, restaurant_id, rating, comment) 
           VALUES (%s, %s, %s, %s) RETURNING review_id""",
        (user_id, restaurant_id, rating, comment)
    )
    # 更新餐廳平均評分
    execute_update(
        """UPDATE restaurant SET rating_avg = 
           (SELECT ROUND(AVG(rating)::NUMERIC, 2) FROM review WHERE restaurant_id = %s)
           WHERE restaurant_id = %s""",
        (restaurant_id, restaurant_id)
    )
    return review_id

def get_restaurant_reviews(restaurant_id):
    return execute_query(
        """SELECT rv.*, u.name as user_name 
           FROM review rv 
           JOIN "user" u ON rv.user_id = u.user_id 
           WHERE rv.restaurant_id = %s 
           ORDER BY rv.review_time DESC""",
        (restaurant_id,)
    )

# --- 收藏相關 ---
def add_favorite(user_id, restaurant_id):
    with get_cursor(commit=True) as cursor:
        cursor.execute(
            "INSERT INTO favorite (user_id, restaurant_id) VALUES (%s, %s) ON CONFLICT DO NOTHING",
            (user_id, restaurant_id)
        )

def remove_favorite(user_id, restaurant_id):
    return execute_update(
        "DELETE FROM favorite WHERE user_id = %s AND restaurant_id = %s",
        (user_id, restaurant_id)
    )

def get_user_favorites(user_id):
    return execute_query(
        """SELECT r.*, c.name as category_name 
           FROM favorite f 
           JOIN restaurant r ON f.restaurant_id = r.restaurant_id 
           LEFT JOIN category c ON r.category_id = c.category_id 
           WHERE f.user_id = %s""",
        (user_id,)
    )

# --- 分類相關 ---
def get_all_categories():
    return execute_query("SELECT * FROM category ORDER BY category_id")

# --- 分析相關 (資料分析師用) ---
def get_popular_items(restaurant_id=None, limit=10):
    """熱門餐點分析"""
    if restaurant_id:
        return execute_query(
            """SELECT m.name, m.price, COUNT(od.item_id) as order_count, SUM(od.quantity) as total_qty
               FROM order_detail od
               JOIN menu m ON od.item_id = m.item_id
               WHERE m.restaurant_id = %s
               GROUP BY m.item_id, m.name, m.price
               ORDER BY order_count DESC
               LIMIT %s""",
            (restaurant_id, limit)
        )
    return execute_query(
        """SELECT r.name as restaurant_name, m.name as item_name, m.price, 
                  COUNT(od.item_id) as order_count, SUM(od.quantity) as total_qty
           FROM order_detail od
           JOIN menu m ON od.item_id = m.item_id
           JOIN restaurant r ON m.restaurant_id = r.restaurant_id
           GROUP BY r.restaurant_id, r.name, m.item_id, m.name, m.price
           ORDER BY order_count DESC
           LIMIT %s""",
        (limit,)
    )

def get_revenue_by_date(restaurant_id, start_date, end_date):
    """營收統計"""
    return execute_query(
        """SELECT DATE(order_time) as date, COUNT(*) as order_count, SUM(total_price) as revenue
           FROM "order"
           WHERE restaurant_id = %s 
             AND order_time BETWEEN %s AND %s
             AND status NOT IN ('cancelled')
           GROUP BY DATE(order_time)
           ORDER BY date""",
        (restaurant_id, start_date, end_date)
    )

def get_peak_hours(restaurant_id=None):
    """尖峰時段分析"""
    if restaurant_id:
        return execute_query(
            """SELECT EXTRACT(HOUR FROM order_time) as hour, COUNT(*) as order_count
               FROM "order"
               WHERE restaurant_id = %s AND status != 'cancelled'
               GROUP BY hour
               ORDER BY order_count DESC""",
            (restaurant_id,)
        )
    return execute_query(
        """SELECT EXTRACT(HOUR FROM order_time) as hour, COUNT(*) as order_count
           FROM "order"
           WHERE status != 'cancelled'
           GROUP BY hour
           ORDER BY order_count DESC"""
    )

def get_category_stats():
    """各分類營收統計"""
    return execute_query(
        """SELECT c.name as category, COUNT(DISTINCT r.restaurant_id) as restaurant_count,
                  COUNT(o.order_id) as total_orders, COALESCE(SUM(o.total_price), 0) as total_revenue
           FROM category c
           LEFT JOIN restaurant r ON c.category_id = r.category_id
           LEFT JOIN "order" o ON r.restaurant_id = o.restaurant_id AND o.status != 'cancelled'
           GROUP BY c.category_id, c.name
           ORDER BY total_revenue DESC"""
    )

def get_user_order_stats():
    """使用者訂單統計"""
    return execute_query(
        """SELECT u.user_id, u.name, COUNT(o.order_id) as order_count, 
                  COALESCE(SUM(o.total_price), 0) as total_spent
           FROM "user" u
           LEFT JOIN "order" o ON u.user_id = o.user_id AND o.status != 'cancelled'
           GROUP BY u.user_id, u.name
           ORDER BY total_spent DESC
           LIMIT 20"""
    )
