"""
MiniEats - MongoDB 連接模組
用於儲存使用者行為資料（搜尋紀錄、瀏覽紀錄）
"""
from pymongo import MongoClient
from datetime import datetime
import os

# MongoDB 設定
MONGO_URI = os.getenv('MONGO_URI', 'mongodb://localhost:27017/')
MONGO_DB = os.getenv('MONGO_DB', 'minieats')

client = None
db = None

def init_mongo():
    """初始化 MongoDB 連接"""
    global client, db
    client = MongoClient(MONGO_URI)
    db = client[MONGO_DB]
    
    # 建立索引
    db.search_logs.create_index([('user_id', 1), ('timestamp', -1)])
    db.search_logs.create_index([('keyword', 'text')])
    db.view_logs.create_index([('user_id', 1), ('timestamp', -1)])
    db.view_logs.create_index([('restaurant_id', 1), ('timestamp', -1)])
    
    print(f"[MongoDB] 已連接到 {MONGO_DB}")

def close_mongo():
    """關閉 MongoDB 連接"""
    global client
    if client:
        client.close()
        print("[MongoDB] 連接已關閉")

# ====================
# 搜尋紀錄
# ====================

def log_search(user_id, keyword, result_count, filters=None):
    """記錄使用者搜尋行為"""
    doc = {
        'user_id': user_id,
        'keyword': keyword,
        'result_count': result_count,
        'filters': filters or {},
        'timestamp': datetime.utcnow()
    }
    return db.search_logs.insert_one(doc).inserted_id

def get_user_search_history(user_id, limit=20):
    """取得使用者搜尋歷史"""
    return list(db.search_logs.find(
        {'user_id': user_id},
        {'_id': 0}
    ).sort('timestamp', -1).limit(limit))

def get_popular_searches(limit=10):
    """熱門搜尋關鍵字"""
    pipeline = [
        {'$group': {
            '_id': '$keyword',
            'count': {'$sum': 1},
            'avg_results': {'$avg': '$result_count'}
        }},
        {'$sort': {'count': -1}},
        {'$limit': limit}
    ]
    return list(db.search_logs.aggregate(pipeline))

def get_search_trends(days=7):
    """搜尋趨勢（按日）"""
    from datetime import timedelta
    start_date = datetime.utcnow() - timedelta(days=days)
    
    pipeline = [
        {'$match': {'timestamp': {'$gte': start_date}}},
        {'$group': {
            '_id': {
                'date': {'$dateToString': {'format': '%Y-%m-%d', 'date': '$timestamp'}},
                'keyword': '$keyword'
            },
            'count': {'$sum': 1}
        }},
        {'$sort': {'_id.date': 1, 'count': -1}}
    ]
    return list(db.search_logs.aggregate(pipeline))

# ====================
# 瀏覽紀錄
# ====================

def log_view(user_id, restaurant_id, restaurant_name, duration_seconds=None):
    """記錄使用者瀏覽餐廳行為"""
    doc = {
        'user_id': user_id,
        'restaurant_id': restaurant_id,
        'restaurant_name': restaurant_name,
        'duration_seconds': duration_seconds,
        'timestamp': datetime.utcnow()
    }
    return db.view_logs.insert_one(doc).inserted_id

def get_user_view_history(user_id, limit=20):
    """取得使用者瀏覽歷史"""
    return list(db.view_logs.find(
        {'user_id': user_id},
        {'_id': 0}
    ).sort('timestamp', -1).limit(limit))

def get_restaurant_views(restaurant_id, days=30):
    """餐廳瀏覽統計"""
    from datetime import timedelta
    start_date = datetime.utcnow() - timedelta(days=days)
    
    pipeline = [
        {'$match': {
            'restaurant_id': restaurant_id,
            'timestamp': {'$gte': start_date}
        }},
        {'$group': {
            '_id': {'$dateToString': {'format': '%Y-%m-%d', 'date': '$timestamp'}},
            'view_count': {'$sum': 1},
            'unique_users': {'$addToSet': '$user_id'}
        }},
        {'$project': {
            'date': '$_id',
            'view_count': 1,
            'unique_users': {'$size': '$unique_users'}
        }},
        {'$sort': {'_id': 1}}
    ]
    return list(db.view_logs.aggregate(pipeline))

def get_most_viewed_restaurants(limit=10):
    """最多人瀏覽的餐廳"""
    pipeline = [
        {'$group': {
            '_id': '$restaurant_id',
            'restaurant_name': {'$first': '$restaurant_name'},
            'view_count': {'$sum': 1},
            'unique_users': {'$addToSet': '$user_id'}
        }},
        {'$project': {
            'restaurant_id': '$_id',
            'restaurant_name': 1,
            'view_count': 1,
            'unique_users': {'$size': '$unique_users'}
        }},
        {'$sort': {'view_count': -1}},
        {'$limit': limit}
    ]
    return list(db.view_logs.aggregate(pipeline))

# ====================
# 綜合分析
# ====================

def get_user_behavior_summary(user_id):
    """使用者行為摘要"""
    search_count = db.search_logs.count_documents({'user_id': user_id})
    view_count = db.view_logs.count_documents({'user_id': user_id})
    
    # 最常搜尋的關鍵字
    top_searches = list(db.search_logs.aggregate([
        {'$match': {'user_id': user_id}},
        {'$group': {'_id': '$keyword', 'count': {'$sum': 1}}},
        {'$sort': {'count': -1}},
        {'$limit': 5}
    ]))
    
    # 最常瀏覽的餐廳
    top_views = list(db.view_logs.aggregate([
        {'$match': {'user_id': user_id}},
        {'$group': {
            '_id': '$restaurant_id',
            'name': {'$first': '$restaurant_name'},
            'count': {'$sum': 1}
        }},
        {'$sort': {'count': -1}},
        {'$limit': 5}
    ]))
    
    return {
        'user_id': user_id,
        'total_searches': search_count,
        'total_views': view_count,
        'top_searches': top_searches,
        'top_viewed_restaurants': top_views
    }

def get_conversion_rate():
    """瀏覽到訂單的轉換率分析"""
    # 這需要結合 PostgreSQL 的訂單資料
    # 這裡只返回瀏覽統計
    pipeline = [
        {'$group': {
            '_id': '$restaurant_id',
            'restaurant_name': {'$first': '$restaurant_name'},
            'total_views': {'$sum': 1},
            'unique_viewers': {'$addToSet': '$user_id'}
        }},
        {'$project': {
            'restaurant_id': '$_id',
            'restaurant_name': 1,
            'total_views': 1,
            'unique_viewers': {'$size': '$unique_viewers'}
        }},
        {'$sort': {'total_views': -1}}
    ]
    return list(db.view_logs.aggregate(pipeline))

def get_hourly_activity():
    """每小時活動分析"""
    pipeline = [
        {'$group': {
            '_id': {'$hour': '$timestamp'},
            'search_count': {'$sum': 1}
        }},
        {'$sort': {'_id': 1}}
    ]
    search_by_hour = {r['_id']: r['search_count'] for r in db.search_logs.aggregate(pipeline)}
    view_by_hour = {r['_id']: r['search_count'] for r in db.view_logs.aggregate(pipeline)}
    
    return {
        'search_by_hour': search_by_hour,
        'view_by_hour': view_by_hour
    }
