-- MiniEats 測試資料
-- 包含基本資料 + 大量訂單資料（符合 ≥10000 筆要求）

-- 分類
INSERT INTO category (name, description) VALUES
('中式', '中華料理、麵食、小吃'),
('日式', '日本料理、壽司、拉麵'),
('西式', '牛排、義大利麵、漢堡'),
('飲品', '手搖飲、咖啡、果汁'),
('甜點', '蛋糕、冰品、甜食');

-- 管理員
INSERT INTO admin (name, mail, password, role) VALUES
('系統管理員', 'admin@minieats.com', 'admin123', 'super'),
('內容審核員', 'mod@minieats.com', 'mod123', 'moderator');

-- 商家 (10 個)
INSERT INTO merchant (name, mail, password, phone) VALUES
('王老闆', 'wang@example.com', 'pass123', '0912345678'),
('林老闆', 'lin@example.com', 'pass123', '0923456789'),
('陳老闆', 'chen@example.com', 'pass123', '0934567890'),
('李老闆', 'lee@example.com', 'pass123', '0945678901'),
('張老闆', 'zhang@example.com', 'pass123', '0956789012'),
('黃老闆', 'huang@example.com', 'pass123', '0967890123'),
('吳老闆', 'wu@example.com', 'pass123', '0978901234'),
('劉老闆', 'liu@example.com', 'pass123', '0989012345'),
('蔡老闆', 'tsai@example.com', 'pass123', '0990123456'),
('楊老闆', 'yang@example.com', 'pass123', '0901234567');

-- 餐廳 (15 間)
INSERT INTO restaurant (merchant_id, category_id, name, address, phone, open_hour, rating_avg) VALUES
(1, 1, '阿婆麵攤', '台北市大安區羅斯福路四段1號', '02-23456789', '11:00-21:00', 4.3),
(1, 1, '老王滷肉飯', '台北市大安區基隆路四段43號', '02-23456790', '10:00-20:00', 4.1),
(2, 2, '小林壽司', '台北市大安區復興南路二段10號', '02-27654321', '11:30-21:30', 4.5),
(2, 2, '東京拉麵', '台北市大安區忠孝東路三段5號', '02-27654322', '11:00-22:00', 4.4),
(3, 3, '牛伯牛排', '台北市中正區南海路20號', '02-23987654', '11:00-21:00', 4.7),
(3, 3, '義饗天開', '台北市中正區汀州路三段8號', '02-23987655', '11:30-21:00', 4.2),
(4, 4, '茶語時光', '台北市大安區新生南路三段15號', '02-23698741', '09:00-22:00', 4.8),
(4, 4, '果然好喝', '台北市大安區和平東路二段3號', '02-23698742', '10:00-21:00', 4.0),
(5, 5, '甜心工坊', '台北市中山區民生東路一段12號', '02-25147896', '12:00-20:00', 4.6),
(5, 5, '冰島冰品', '台北市中山區南京東路二段7號', '02-25147897', '13:00-21:00', 4.3),
(6, 1, '四川麻辣', '台北市信義區松仁路8號', '02-27894561', '11:00-22:00', 4.4),
(7, 2, '大和食堂', '台北市松山區八德路四段22號', '02-27561234', '11:00-21:30', 4.5),
(8, 3, '美式漢堡', '台北市內湖區成功路三段18號', '02-27893456', '10:00-22:00', 4.1),
(9, 4, '咖啡研究室', '台北市文山區木柵路二段9號', '02-29367845', '08:00-20:00', 4.7),
(10, 1, '港式茶餐廳', '台北市士林區中正路25號', '02-28761234', '07:00-21:00', 4.2);

-- 菜單項目 (每間餐廳 5-8 項，共約 100 項)
-- 阿婆麵攤
INSERT INTO menu (restaurant_id, name, description, price, item_category) VALUES
(1, '紅燒牛肉麵', '半筋半肉大碗', 130, 'main'),
(1, '乾拌麵', '蔥油香拌', 60, 'main'),
(1, '滷味拼盤', '豆干+海帶+米血', 80, 'side'),
(1, '貢丸湯', '手工貢丸', 35, 'side'),
(1, '紅茶', '古早味紅茶', 20, 'drinks');

-- 老王滷肉飯
INSERT INTO menu (restaurant_id, name, description, price, item_category) VALUES
(2, '滷肉飯', '招牌滷肉飯', 40, 'main'),
(2, '雞腿便當', '炸雞腿+三配菜', 90, 'main'),
(2, '排骨便當', '炸排骨+三配菜', 85, 'main'),
(2, '燙青菜', '當季時蔬', 30, 'side'),
(2, '味噌湯', '豆腐海帶', 20, 'side');

-- 小林壽司
INSERT INTO menu (restaurant_id, name, description, price, item_category) VALUES
(3, '綜合生魚片', '鮭魚+鮪魚+旗魚', 320, 'main'),
(3, '鰻魚丼', '蒲燒鰻魚飯', 220, 'main'),
(3, '炸蝦天婦羅', '酥脆炸蝦6隻', 150, 'side'),
(3, '味噌湯', '日式味噌', 30, 'side'),
(3, '抹茶冰淇淋', '京都抹茶', 60, 'dessert');

-- 東京拉麵
INSERT INTO menu (restaurant_id, name, description, price, item_category) VALUES
(4, '豚骨拉麵', '濃郁豚骨湯頭', 180, 'main'),
(4, '味噌拉麵', '北海道味噌', 170, 'main'),
(4, '叉燒飯', '厚切叉燒', 120, 'main'),
(4, '煎餃', '日式煎餃5個', 60, 'side'),
(4, '可樂', '冰涼可樂', 30, 'drinks');

-- 牛伯牛排
INSERT INTO menu (restaurant_id, name, description, price, item_category) VALUES
(5, '經典牛排套餐', '7oz菲力+濃湯+飲料', 280, 'main'),
(5, '香煎雞腿排', '附薯條與沙拉', 180, 'main'),
(5, '黑胡椒豬排', '經典口味', 160, 'main'),
(5, '凱薩沙拉', '羅馬生菜沙拉', 80, 'side'),
(5, '濃湯', '每日濃湯', 50, 'side'),
(5, '紅茶', '無限續杯', 30, 'drinks');

-- 義饗天開
INSERT INTO menu (restaurant_id, name, description, price, item_category) VALUES
(6, '白酒蛤蜊麵', '新鮮蛤蜊', 220, 'main'),
(6, '番茄肉醬麵', '經典口味', 180, 'main'),
(6, '奶油培根麵', '香濃奶油', 190, 'main'),
(6, '蒜香麵包', '烤蒜香麵包', 60, 'side'),
(6, '提拉米蘇', '義式甜點', 90, 'dessert');

-- 茶語時光
INSERT INTO menu (restaurant_id, name, description, price, item_category) VALUES
(7, '黑糖珍珠鮮奶', '手炒黑糖', 65, 'drinks'),
(7, '四季春茶', '清香回甘', 35, 'drinks'),
(7, '芒果冰沙', '季節限定', 75, 'drinks'),
(7, '烏龍拿鐵', '台灣烏龍', 55, 'drinks'),
(7, '百香果綠茶', '酸甜清爽', 50, 'drinks');

-- 果然好喝
INSERT INTO menu (restaurant_id, name, description, price, item_category) VALUES
(8, '西瓜汁', '現榨西瓜', 50, 'drinks'),
(8, '綜合果汁', '多種水果', 65, 'drinks'),
(8, '木瓜牛奶', '香濃木瓜', 60, 'drinks'),
(8, '檸檬愛玉', '手工愛玉', 45, 'drinks');

-- 甜心工坊
INSERT INTO menu (restaurant_id, name, description, price, item_category) VALUES
(9, '草莓蛋糕', '新鮮草莓', 120, 'dessert'),
(9, '巧克力熔岩', '濃郁巧克力', 140, 'dessert'),
(9, '起司蛋糕', '紐約風格', 110, 'dessert'),
(9, '馬卡龍', '法式馬卡龍3入', 90, 'dessert'),
(9, '紅茶', '伯爵紅茶', 60, 'drinks');

-- 冰島冰品
INSERT INTO menu (restaurant_id, name, description, price, item_category) VALUES
(10, '芒果冰', '新鮮芒果剉冰', 80, 'dessert'),
(10, '草莓雪花冰', '綿密雪花', 90, 'dessert'),
(10, '紅豆牛奶冰', '萬丹紅豆', 70, 'dessert'),
(10, '仙草凍', '手工仙草', 50, 'dessert');

-- 四川麻辣
INSERT INTO menu (restaurant_id, name, description, price, item_category) VALUES
(11, '麻辣鍋', '四川麻辣湯底', 350, 'main'),
(11, '酸菜魚', '酸菜魚片', 280, 'main'),
(11, '水煮牛', '麻辣水煮', 260, 'main'),
(11, '擔擔麵', '四川擔擔麵', 100, 'main'),
(11, '酸梅湯', '消暑解辣', 30, 'drinks');

-- 大和食堂
INSERT INTO menu (restaurant_id, name, description, price, item_category) VALUES
(12, '親子丼', '滑嫩雞肉蛋', 150, 'main'),
(12, '豬排丼', '酥脆豬排', 160, 'main'),
(12, '咖哩飯', '日式咖哩', 140, 'main'),
(12, '烏龍麵', '讚岐烏龍', 130, 'main'),
(12, '茶碗蒸', '滑嫩茶碗蒸', 40, 'side');

-- 美式漢堡
INSERT INTO menu (restaurant_id, name, description, price, item_category) VALUES
(13, '經典牛肉堡', '安格斯牛肉', 150, 'main'),
(13, '培根起司堡', '培根+起司', 170, 'main'),
(13, '雞腿堡', '酥炸雞腿', 130, 'main'),
(13, '薯條', '黃金薯條', 50, 'side'),
(13, '洋蔥圈', '酥炸洋蔥圈', 60, 'side'),
(13, '可樂', '冰可樂', 35, 'drinks');

-- 咖啡研究室
INSERT INTO menu (restaurant_id, name, description, price, item_category) VALUES
(14, '美式咖啡', '單品手沖', 80, 'drinks'),
(14, '拿鐵', '義式拿鐵', 100, 'drinks'),
(14, '卡布奇諾', '綿密奶泡', 100, 'drinks'),
(14, '抹茶拿鐵', '日本抹茶', 110, 'drinks'),
(14, '可頌', '法式可頌', 50, 'side');

-- 港式茶餐廳
INSERT INTO menu (restaurant_id, name, description, price, item_category) VALUES
(15, '菠蘿油', '酥脆菠蘿包', 45, 'main'),
(15, '叉燒飯', '蜜汁叉燒', 100, 'main'),
(15, '乾炒牛河', '港式經典', 130, 'main'),
(15, '港式奶茶', '絲襪奶茶', 50, 'drinks'),
(15, '西多士', '法蘭西多士', 60, 'dessert');

-- 使用者 (100 個，用函數生成)
INSERT INTO "user" (name, mail, password, phone, address)
SELECT 
    '使用者' || i,
    'user' || i || '@example.com',
    'pass123',
    '09' || LPAD((10000000 + i)::TEXT, 8, '0'),
    '台北市大安區羅斯福路' || (i % 5 + 1) || '段' || (i % 100 + 1) || '號'
FROM generate_series(1, 100) AS i;

-- 訂單 (生成 15000 筆，符合 ≥10000 筆要求)
-- 使用 generate_series 和隨機函數
INSERT INTO "order" (user_id, restaurant_id, order_time, status, total_price)
SELECT 
    (random() * 99 + 1)::INT,  -- user_id: 1-100
    (random() * 14 + 1)::INT,  -- restaurant_id: 1-15
    TIMESTAMP '2024-01-01' + (random() * 365) * INTERVAL '1 day' + (random() * 14 + 10) * INTERVAL '1 hour',
    (ARRAY['paid', 'preparing', 'ready', 'completed', 'completed', 'completed', 'completed'])[floor(random() * 7 + 1)],
    (random() * 400 + 50)::INT
FROM generate_series(1, 15000);

-- 訂單明細 (每筆訂單 1-3 項)
INSERT INTO order_detail (order_id, item_id, quantity, unit_price)
SELECT 
    o.order_id,
    m.item_id,
    (random() * 2 + 1)::INT,
    m.price
FROM "order" o
JOIN menu m ON m.restaurant_id = o.restaurant_id
WHERE random() < 0.4  -- 每個餐廳的餐點有 40% 機率被選中
ON CONFLICT (order_id, item_id) DO NOTHING;

-- 付款紀錄 (每筆訂單一筆)
INSERT INTO payment (order_id, method, status, payment_time)
SELECT 
    order_id,
    (ARRAY['credit_card', 'mobile_pay', 'cash'])[floor(random() * 3 + 1)],
    CASE WHEN status = 'cancelled' THEN 'failed' ELSE 'success' END,
    order_time
FROM "order";

-- 評價 (約 500 筆)
INSERT INTO review (user_id, restaurant_id, rating, comment, review_time)
SELECT DISTINCT ON (uid, rid)
    uid,
    rid,
    rating,
    comment,
    review_time
FROM (
    SELECT
        (random() * 99 + 1)::INT AS uid,
        (random() * 14 + 1)::INT AS rid,
        (random() * 4 + 1)::INT AS rating,
        (ARRAY['很好吃！', '服務態度佳', 'CP值高', '會再來', '餐點新鮮', '出餐快速', '環境舒適', '推薦！'])[floor(random() * 8 + 1)] AS comment,
        TIMESTAMP '2024-01-01' + (random() * 365) * INTERVAL '1 day' AS review_time
    FROM generate_series(1, 800)
) t
ON CONFLICT (user_id, restaurant_id) DO NOTHING;


-- 收藏 (約 300 筆)
INSERT INTO favorite (user_id, restaurant_id)
SELECT DISTINCT ON (uid, rid)
    uid, rid
FROM (
    SELECT
        (random() * 99 + 1)::INT AS uid,
        (random() * 14 + 1)::INT AS rid
    FROM generate_series(1, 500)
) t
ON CONFLICT (user_id, restaurant_id) DO NOTHING;


-- 更新餐廳平均評分
UPDATE restaurant r
SET rating_avg = COALESCE(
    (SELECT ROUND(AVG(rating)::NUMERIC, 2) FROM review WHERE restaurant_id = r.restaurant_id),
    0
);
