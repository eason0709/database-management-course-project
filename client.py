"""
MiniEats - CLI 前端客戶端
使用者透過命令列介面操作系統
"""
import requests
import os
import sys

# 伺服器位址
SERVER_URL = os.getenv('SERVER_URL', 'http://localhost:5000')

# 當前登入狀態
current_user = None  # {'user_id': 1, 'name': '...', 'role': 'user'/'merchant'}

def clear_screen():
    os.system('cls' if os.name == 'nt' else 'clear')

def pause():
    input("\n按 Enter 繼續...")

def api_call(method, endpoint, data=None, params=None):
    """呼叫 API"""
    url = f"{SERVER_URL}/api{endpoint}"
    try:
        if method == 'GET':
            resp = requests.get(url, params=params, timeout=10)
        elif method == 'POST':
            resp = requests.post(url, json=data, timeout=10)
        elif method == 'PUT':
            resp = requests.put(url, json=data, timeout=10)
        elif method == 'DELETE':
            resp = requests.delete(url, json=data, timeout=10)
        
        result = resp.json()
        return result
    except requests.exceptions.ConnectionError:
        return {'success': False, 'message': '無法連接伺服器，請確認伺服器已啟動'}
    except Exception as e:
        return {'success': False, 'message': f'錯誤: {str(e)}'}

# ====================
# 顯示工具
# ====================

def print_header(title):
    clear_screen()
    print("=" * 60)
    print(f"  MiniEats - {title}")
    print("=" * 60)
    if current_user:
        print(f"  目前登入: {current_user['name']} ({current_user['role']})")
    print("-" * 60)

def print_menu(options):
    for key, text in options.items():
        print(f"  [{key}] {text}")
    print("-" * 60)

def print_table(data, columns):
    """簡易表格輸出"""
    if not data:
        print("  (無資料)")
        return
    
    # 計算欄寬
    widths = {col: len(col) for col in columns}
    for row in data:
        for col in columns:
            val = str(row.get(col, ''))[:30]
            widths[col] = max(widths[col], len(val))
    
    # 輸出標題
    header = " | ".join(col.ljust(widths[col]) for col in columns)
    print(f"  {header}")
    print("  " + "-" * len(header))
    
    # 輸出資料
    for row in data:
        line = " | ".join(str(row.get(col, ''))[:30].ljust(widths[col]) for col in columns)
        print(f"  {line}")

# ====================
# 主選單
# ====================

def main_menu():
    while True:
        print_header("校園美食訂餐平台")
        
        if not current_user:
            print_menu({
                '1': '使用者登入',
                '2': '使用者註冊',
                '3': '商家登入',
                '0': '離開系統'
            })
        elif current_user['role'] == 'user':
            print_menu({
                '1': '瀏覽餐廳',
                '2': '搜尋餐廳',
                '3': '依分類瀏覽',
                '4': '我的訂單',
                '5': '我的收藏',
                '9': '登出',
                '0': '離開系統'
            })
        else:  # merchant
            print_menu({
                '1': '我的餐廳',
                '2': '訂單管理',
                '3': '營收報表',
                '9': '登出',
                '0': '離開系統'
            })
        
        choice = input("請選擇功能: ").strip()
        
        if choice == '0':
            print("\n感謝使用 MiniEats，再見！")
            break
        
        if not current_user:
            handle_guest_menu(choice)
        elif current_user['role'] == 'user':
            handle_user_menu(choice)
        else:
            handle_merchant_menu(choice)

# ====================
# 訪客功能
# ====================

def handle_guest_menu(choice):
    global current_user
    
    if choice == '1':
        user_login()
    elif choice == '2':
        user_register()
    elif choice == '3':
        merchant_login()

def user_login():
    global current_user
    print_header("使用者登入")
    
    email = input("Email: ").strip()
    password = input("密碼: ").strip()
    
    result = api_call('POST', '/user/login', {'email': email, 'password': password})
    if result['success']:
        current_user = result['data']
        print(f"\n✓ 歡迎回來，{current_user['name']}！")
    else:
        print(f"\n✗ {result['message']}")
    pause()

def user_register():
    print_header("使用者註冊")
    
    name = input("姓名: ").strip()
    email = input("Email: ").strip()
    password = input("密碼: ").strip()
    phone = input("電話: ").strip()
    address = input("外送地址: ").strip()
    
    result = api_call('POST', '/user/register', {
        'name': name, 'email': email, 'password': password,
        'phone': phone, 'address': address
    })
    
    if result['success']:
        print(f"\n✓ 註冊成功！請使用 Email 登入")
    else:
        print(f"\n✗ {result['message']}")
    pause()

def merchant_login():
    global current_user
    print_header("商家登入")
    
    email = input("Email: ").strip()
    password = input("密碼: ").strip()
    
    result = api_call('POST', '/merchant/login', {'email': email, 'password': password})
    if result['success']:
        current_user = result['data']
        print(f"\n✓ 歡迎回來，{current_user['name']}！")
    else:
        print(f"\n✗ {result['message']}")
    pause()

# ====================
# 使用者功能
# ====================

def handle_user_menu(choice):
    global current_user
    
    if choice == '1':
        browse_restaurants()
    elif choice == '2':
        search_restaurants()
    elif choice == '3':
        browse_by_category()
    elif choice == '4':
        my_orders()
    elif choice == '5':
        my_favorites()
    elif choice == '9':
        current_user = None
        print("\n已登出")
        pause()

def browse_restaurants():
    print_header("所有餐廳")
    
    result = api_call('GET', '/restaurants', params={'user_id': current_user['user_id']})
    if not result['success']:
        print(f"✗ {result['message']}")
        pause()
        return
    
    restaurants = result['data']
    print_table(restaurants, ['restaurant_id', 'name', 'category_name', 'rating_avg', 'status'])
    
    print("\n輸入餐廳編號查看菜單，或按 Enter 返回")
    choice = input("餐廳編號: ").strip()
    
    if choice.isdigit():
        view_restaurant(int(choice))

def search_restaurants():
    print_header("搜尋餐廳")
    
    keyword = input("關鍵字: ").strip()
    if not keyword:
        return
    
    result = api_call('GET', '/restaurants', params={
        'keyword': keyword,
        'user_id': current_user['user_id']
    })
    
    if not result['success']:
        print(f"✗ {result['message']}")
        pause()
        return
    
    restaurants = result['data']
    print(f"\n找到 {len(restaurants)} 間餐廳:")
    print_table(restaurants, ['restaurant_id', 'name', 'category_name', 'rating_avg'])
    
    print("\n輸入餐廳編號查看菜單，或按 Enter 返回")
    choice = input("餐廳編號: ").strip()
    
    if choice.isdigit():
        view_restaurant(int(choice))

def browse_by_category():
    print_header("依分類瀏覽")
    
    result = api_call('GET', '/categories')
    if not result['success']:
        print(f"✗ {result['message']}")
        pause()
        return
    
    categories = result['data']
    for cat in categories:
        print(f"  [{cat['category_id']}] {cat['name']}")
    
    choice = input("\n選擇分類: ").strip()
    if not choice.isdigit():
        return
    
    result = api_call('GET', '/restaurants', params={'category': choice})
    if result['success']:
        print(f"\n該分類餐廳:")
        print_table(result['data'], ['restaurant_id', 'name', 'rating_avg', 'status'])
        
        rid = input("\n輸入餐廳編號查看菜單: ").strip()
        if rid.isdigit():
            view_restaurant(int(rid))

def view_restaurant(restaurant_id):
    """查看餐廳詳情並點餐"""
    result = api_call('GET', f'/restaurants/{restaurant_id}', 
                      params={'user_id': current_user['user_id']})
    
    if not result['success']:
        print(f"✗ {result['message']}")
        pause()
        return
    
    restaurant = result['data']
    
    while True:
        print_header(f"餐廳: {restaurant['name']}")
        print(f"  分類: {restaurant.get('category_name', '-')}")
        print(f"  地址: {restaurant['address']}")
        print(f"  電話: {restaurant['phone']}")
        print(f"  營業時間: {restaurant['open_hour']}")
        print(f"  評分: ★ {restaurant['rating_avg']}")
        print("-" * 60)
        
        # 取得菜單
        menu_result = api_call('GET', f'/restaurants/{restaurant_id}/menu')
        menu = menu_result.get('data', [])
        
        print("\n【菜單】")
        print_table(menu, ['item_id', 'name', 'price', 'item_category'])
        
        print_menu({
            '1': '開始點餐',
            '2': '查看評價',
            '3': '加入收藏',
            '0': '返回'
        })
        
        choice = input("請選擇: ").strip()
        
        if choice == '0':
            break
        elif choice == '1':
            place_order(restaurant, menu)
        elif choice == '2':
            view_reviews(restaurant_id)
        elif choice == '3':
            add_to_favorites(restaurant_id)

def place_order(restaurant, menu):
    """點餐流程"""
    print_header(f"點餐 - {restaurant['name']}")
    
    cart = []  # [{'item_id': 1, 'name': '...', 'quantity': 2, 'price': 100}, ...]
    
    while True:
        print("\n【菜單】")
        for item in menu:
            print(f"  [{item['item_id']}] {item['name']} - ${item['price']}")
        
        print("\n【購物車】")
        if cart:
            total = 0
            for item in cart:
                subtotal = item['price'] * item['quantity']
                total += subtotal
                print(f"  {item['name']} x{item['quantity']} = ${subtotal}")
            print(f"  ─────────────")
            print(f"  總計: ${total}")
        else:
            print("  (空)")
        
        print("\n[A] 新增餐點  [R] 移除餐點  [C] 確認結帳  [Q] 取消")
        action = input("請選擇: ").strip().upper()
        
        if action == 'Q':
            break
        elif action == 'A':
            item_id = input("餐點編號: ").strip()
            qty = input("數量 (預設 1): ").strip() or '1'
            
            if item_id.isdigit() and qty.isdigit():
                item_id = int(item_id)
                qty = int(qty)
                
                menu_item = next((m for m in menu if m['item_id'] == item_id), None)
                if menu_item:
                    # 檢查是否已在購物車
                    existing = next((c for c in cart if c['item_id'] == item_id), None)
                    if existing:
                        existing['quantity'] += qty
                    else:
                        cart.append({
                            'item_id': item_id,
                            'name': menu_item['name'],
                            'quantity': qty,
                            'price': menu_item['price']
                        })
                    print(f"✓ 已加入 {menu_item['name']} x{qty}")
                else:
                    print("✗ 餐點不存在")
        
        elif action == 'R':
            if cart:
                for i, item in enumerate(cart):
                    print(f"  [{i}] {item['name']} x{item['quantity']}")
                idx = input("移除編號: ").strip()
                if idx.isdigit() and 0 <= int(idx) < len(cart):
                    removed = cart.pop(int(idx))
                    print(f"✓ 已移除 {removed['name']}")
        
        elif action == 'C':
            if not cart:
                print("✗ 購物車是空的")
                continue
            
            print("\n【付款方式】")
            print("  [1] 信用卡")
            print("  [2] 行動支付")
            print("  [3] 現金")
            payment = input("選擇付款方式: ").strip()
            payment_map = {'1': 'credit_card', '2': 'mobile_pay', '3': 'cash'}
            
            if payment not in payment_map:
                print("✗ 無效的付款方式")
                continue
            
            note = input("備註 (可留空): ").strip()
            
            # 送出訂單
            order_data = {
                'user_id': current_user['user_id'],
                'restaurant_id': restaurant['restaurant_id'],
                'items': [{'item_id': c['item_id'], 'quantity': c['quantity']} for c in cart],
                'payment_method': payment_map[payment],
                'note': note or None
            }
            
            result = api_call('POST', '/orders', order_data)
            if result['success']:
                print(f"\n✓ 訂單建立成功！")
                print(f"  訂單編號: {result['data']['order_id']}")
                print(f"  總金額: ${result['data']['total_price']}")
                pause()
                break
            else:
                print(f"\n✗ {result['message']}")

def view_reviews(restaurant_id):
    """查看餐廳評價"""
    print_header("餐廳評價")
    
    result = api_call('GET', f'/restaurants/{restaurant_id}/reviews')
    if result['success']:
        reviews = result['data']
        if reviews:
            for r in reviews[:10]:
                print(f"  {'★' * r['rating']}{'☆' * (5-r['rating'])} - {r['user_name']}")
                if r['comment']:
                    print(f"    「{r['comment']}」")
                print()
        else:
            print("  尚無評價")
    pause()

def add_to_favorites(restaurant_id):
    """加入收藏"""
    result = api_call('POST', '/favorites', {
        'user_id': current_user['user_id'],
        'restaurant_id': restaurant_id
    })
    print(f"\n{'✓' if result['success'] else '✗'} {result['message']}")
    pause()

def my_orders():
    """我的訂單"""
    print_header("我的訂單")
    
    result = api_call('GET', f'/orders/user/{current_user["user_id"]}')
    if not result['success']:
        print(f"✗ {result['message']}")
        pause()
        return
    
    orders = result['data']
    
    status_text = {
        'paid': '已付款',
        'preparing': '製作中',
        'ready': '可取餐',
        'completed': '已完成',
        'cancelled': '已取消'
    }
    
    for order in orders[:20]:
        print(f"\n  訂單 #{order['order_id']} - {order['restaurant_name']}")
        print(f"  時間: {order['order_time']}")
        print(f"  狀態: {status_text.get(order['status'], order['status'])}")
        print(f"  金額: ${order['total_price']}")
        print("  " + "-" * 40)
    
    print("\n輸入訂單編號查看詳情，或按 Enter 返回")
    choice = input("訂單編號: ").strip()
    
    if choice.isdigit():
        order_id = int(choice)
        detail_result = api_call('GET', f'/orders/{order_id}')
        if detail_result['success']:
            print("\n【訂單明細】")
            for item in detail_result['data']:
                print(f"  {item['item_name']} x{item['quantity']} = ${item['unit_price'] * item['quantity']}")
        
        # 詢問是否評價
        order = next((o for o in orders if o['order_id'] == order_id), None)
        if order and order['status'] == 'completed':
            if input("\n是否評價此餐廳？(y/N): ").strip().lower() == 'y':
                write_review(order['restaurant_id'])
        pause()

def write_review(restaurant_id):
    """撰寫評價"""
    rating = input("評分 (1-5): ").strip()
    if not rating.isdigit() or not 1 <= int(rating) <= 5:
        print("✗ 評分須為 1-5")
        return
    
    comment = input("評論 (可留空): ").strip()
    
    result = api_call('POST', '/reviews', {
        'user_id': current_user['user_id'],
        'restaurant_id': restaurant_id,
        'rating': int(rating),
        'comment': comment
    })
    print(f"\n{'✓' if result['success'] else '✗'} {result['message']}")

def my_favorites():
    """我的收藏"""
    print_header("我的收藏")
    
    result = api_call('GET', f'/favorites/{current_user["user_id"]}')
    if result['success']:
        favorites = result['data']
        print_table(favorites, ['restaurant_id', 'name', 'category_name', 'rating_avg'])
        
        print("\n輸入餐廳編號查看詳情，或按 Enter 返回")
        choice = input("餐廳編號: ").strip()
        if choice.isdigit():
            view_restaurant(int(choice))
    else:
        print(f"✗ {result['message']}")
        pause()

# ====================
# 商家功能
# ====================

def handle_merchant_menu(choice):
    global current_user
    
    if choice == '1':
        manage_restaurants()
    elif choice == '2':
        manage_orders()
    elif choice == '3':
        view_revenue()
    elif choice == '9':
        current_user = None
        print("\n已登出")
        pause()

def manage_restaurants():
    """管理餐廳"""
    print_header("我的餐廳")
    
    result = api_call('GET', f'/merchant/{current_user["merchant_id"]}/restaurants')
    if not result['success']:
        print(f"✗ {result['message']}")
        pause()
        return
    
    restaurants = result['data']
    print_table(restaurants, ['restaurant_id', 'name', 'status', 'rating_avg'])
    
    print("\n輸入餐廳編號管理，或按 Enter 返回")
    choice = input("餐廳編號: ").strip()
    
    if choice.isdigit():
        manage_single_restaurant(int(choice))

def manage_single_restaurant(restaurant_id):
    """管理單一餐廳"""
    result = api_call('GET', f'/restaurants/{restaurant_id}')
    if not result['success']:
        print(f"✗ {result['message']}")
        pause()
        return
    
    restaurant = result['data']
    
    while True:
        print_header(f"管理餐廳: {restaurant['name']}")
        print(f"  狀態: {restaurant['status']}")
        print(f"  評分: ★ {restaurant['rating_avg']}")
        
        print_menu({
            '1': '查看/編輯菜單',
            '2': '切換營業狀態',
            '3': '查看訂單',
            '0': '返回'
        })
        
        choice = input("請選擇: ").strip()
        
        if choice == '0':
            break
        elif choice == '1':
            manage_menu(restaurant_id)
        elif choice == '2':
            new_status = 'closed' if restaurant['status'] == 'open' else 'open'
            api_call('PUT', f'/restaurants/{restaurant_id}/status', {'status': new_status})
            restaurant['status'] = new_status
            print(f"✓ 已更新為 {new_status}")
            pause()
        elif choice == '3':
            view_restaurant_orders(restaurant_id)

def manage_menu(restaurant_id):
    """管理菜單"""
    while True:
        print_header("菜單管理")
        
        result = api_call('GET', f'/restaurants/{restaurant_id}/menu')
        menu = result.get('data', [])
        print_table(menu, ['item_id', 'name', 'price', 'item_category', 'availability'])
        
        print_menu({
            '1': '新增餐點',
            '2': '編輯餐點',
            '0': '返回'
        })
        
        choice = input("請選擇: ").strip()
        
        if choice == '0':
            break
        elif choice == '1':
            name = input("餐點名稱: ").strip()
            desc = input("描述: ").strip()
            price = input("價格: ").strip()
            category = input("分類 (main/side/drinks/dessert): ").strip() or 'main'
            
            if name and price.isdigit():
                result = api_call('POST', f'/restaurants/{restaurant_id}/menu', {
                    'name': name, 'description': desc,
                    'price': int(price), 'category': category
                })
                print(f"\n{'✓' if result['success'] else '✗'} {result['message']}")
            pause()
        
        elif choice == '2':
            item_id = input("餐點編號: ").strip()
            if item_id.isdigit():
                name = input("新名稱 (留空不變): ").strip()
                price = input("新價格 (留空不變): ").strip()
                avail = input("供應中? (y/n/留空不變): ").strip().lower()
                
                update_data = {}
                if name:
                    update_data['name'] = name
                if price.isdigit():
                    update_data['price'] = int(price)
                if avail in ['y', 'n']:
                    update_data['availability'] = avail == 'y'
                
                if update_data:
                    result = api_call('PUT', f'/menu/{item_id}', update_data)
                    print(f"\n{'✓' if result['success'] else '✗'} {result['message']}")
                pause()

def view_restaurant_orders(restaurant_id):
    """查看餐廳訂單"""
    print_header("訂單列表")
    
    status_filter = input("篩選狀態 (paid/preparing/ready/completed/留空全部): ").strip() or None
    
    result = api_call('GET', f'/orders/restaurant/{restaurant_id}', 
                      params={'status': status_filter} if status_filter else None)
    
    if result['success']:
        orders = result['data']
        for order in orders[:20]:
            print(f"\n  #{order['order_id']} | {order['status']} | ${order['total_price']}")
            print(f"  顧客: {order['user_name']} | 電話: {order['user_phone']}")
            print(f"  地址: {order['user_address']}")
            print(f"  時間: {order['order_time']}")
    
    print("\n輸入訂單編號更新狀態，或按 Enter 返回")
    order_id = input("訂單編號: ").strip()
    
    if order_id.isdigit():
        update_order(int(order_id))

def update_order(order_id):
    """更新訂單狀態"""
    print("\n狀態選項: paid → preparing → ready → completed")
    new_status = input("新狀態: ").strip()
    
    if new_status in ['paid', 'preparing', 'ready', 'completed', 'cancelled']:
        result = api_call('PUT', f'/orders/{order_id}/status', {'status': new_status})
        print(f"\n{'✓' if result['success'] else '✗'} {result['message']}")
    else:
        print("✗ 無效狀態")
    pause()

def manage_orders():
    """訂單管理（選擇餐廳）"""
    print_header("訂單管理")
    
    result = api_call('GET', f'/merchant/{current_user["merchant_id"]}/restaurants')
    restaurants = result.get('data', [])
    
    for r in restaurants:
        print(f"  [{r['restaurant_id']}] {r['name']}")
    
    choice = input("\n選擇餐廳: ").strip()
    if choice.isdigit():
        view_restaurant_orders(int(choice))

def view_revenue():
    """營收報表"""
    print_header("營收報表")
    
    result = api_call('GET', f'/merchant/{current_user["merchant_id"]}/restaurants')
    restaurants = result.get('data', [])
    
    for r in restaurants:
        print(f"\n【{r['name']}】")
        
        # 熱門餐點
        pop_result = api_call('GET', '/analytics/popular-items', 
                              params={'restaurant_id': r['restaurant_id'], 'limit': 5})
        if pop_result['success'] and pop_result['data']:
            print("  熱門餐點:")
            for item in pop_result['data']:
                print(f"    - {item['name']}: {item['order_count']} 筆訂單")
        
        # 尖峰時段
        peak_result = api_call('GET', '/analytics/peak-hours',
                               params={'restaurant_id': r['restaurant_id']})
        if peak_result['success'] and peak_result['data']:
            top_hours = peak_result['data'][:3]
            hours_str = ', '.join(f"{int(h['hour'])}:00" for h in top_hours)
            print(f"  尖峰時段: {hours_str}")
    
    pause()

# ====================
# 主程式
# ====================

if __name__ == '__main__':
    print("\n" + "=" * 60)
    print("  歡迎使用 MiniEats 點餐系統")
    print("=" * 60)
    print(f"  連接伺服器: {SERVER_URL}")
    
    # 測試連線
    health = api_call('GET', '/health')
    if health['success']:
        print("  ✓ 伺服器連線正常")
    else:
        print(f"  ✗ {health['message']}")
        print("  請先啟動伺服器: python server.py")
        sys.exit(1)
    
    pause()
    main_menu()
