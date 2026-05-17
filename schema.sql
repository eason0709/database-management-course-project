-- MiniEats 資料庫 Schema
-- 資料庫管理 114-1 期末專案 - 第八組

-- 清除舊表（開發用）
DROP TABLE IF EXISTS order_detail CASCADE;
DROP TABLE IF EXISTS payment CASCADE;
DROP TABLE IF EXISTS review CASCADE;
DROP TABLE IF EXISTS "order" CASCADE;
DROP TABLE IF EXISTS favorite CASCADE;
DROP TABLE IF EXISTS menu CASCADE;
DROP TABLE IF EXISTS restaurant CASCADE;
DROP TABLE IF EXISTS merchant CASCADE;
DROP TABLE IF EXISTS "user" CASCADE;
DROP TABLE IF EXISTS category CASCADE;
DROP TABLE IF EXISTS admin CASCADE;

-- 1. CATEGORY（餐廳分類）
CREATE TABLE category (
    category_id SERIAL PRIMARY KEY,
    name VARCHAR(30) NOT NULL UNIQUE,
    description VARCHAR(100)
);

-- 2. ADMIN（系統管理員）
CREATE TABLE admin (
    admin_id SERIAL PRIMARY KEY,
    name VARCHAR(50) NOT NULL,
    mail VARCHAR(50) NOT NULL UNIQUE,
    password VARCHAR(100) NOT NULL,
    role VARCHAR(30) NOT NULL DEFAULT 'moderator' CHECK (role IN ('super', 'moderator')),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 3. USER（使用者/顧客）
CREATE TABLE "user" (
    user_id SERIAL PRIMARY KEY,
    name VARCHAR(30) NOT NULL,
    mail VARCHAR(50) NOT NULL UNIQUE,
    password VARCHAR(100) NOT NULL,
    phone VARCHAR(15) NOT NULL,
    address VARCHAR(100) NOT NULL,
    register_time TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    status BOOLEAN DEFAULT TRUE  -- TRUE=active, FALSE=suspended
);

-- 4. MERCHANT（商家帳號）
CREATE TABLE merchant (
    merchant_id SERIAL PRIMARY KEY,
    name VARCHAR(30) NOT NULL,
    mail VARCHAR(50) NOT NULL UNIQUE,
    password VARCHAR(100) NOT NULL,
    phone VARCHAR(15) NOT NULL,
    register_time TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    status BOOLEAN DEFAULT TRUE
);

-- 5. RESTAURANT（餐廳）
CREATE TABLE restaurant (
    restaurant_id SERIAL PRIMARY KEY,
    merchant_id INTEGER NOT NULL REFERENCES merchant(merchant_id) ON DELETE CASCADE,
    category_id INTEGER REFERENCES category(category_id) ON DELETE SET NULL,
    name VARCHAR(50) NOT NULL,
    address VARCHAR(100) NOT NULL,
    phone VARCHAR(15) NOT NULL,
    open_hour VARCHAR(50) NOT NULL,
    status VARCHAR(10) DEFAULT 'open' CHECK (status IN ('open', 'closed')),
    rating_avg DECIMAL(3, 2) DEFAULT 0.00 CHECK (rating_avg >= 0 AND rating_avg <= 5),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 6. MENU（菜單項目）
CREATE TABLE menu (
    item_id SERIAL PRIMARY KEY,
    restaurant_id INTEGER NOT NULL REFERENCES restaurant(restaurant_id) ON DELETE CASCADE,
    name VARCHAR(50) NOT NULL,
    description VARCHAR(100),
    price INTEGER NOT NULL CHECK (price >= 0),
    item_category VARCHAR(30) DEFAULT 'main' CHECK (item_category IN ('main', 'side', 'drinks', 'dessert')),
    availability BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 7. FAVORITE（使用者收藏餐廳）
CREATE TABLE favorite (
    user_id INTEGER NOT NULL REFERENCES "user"(user_id) ON DELETE CASCADE,
    restaurant_id INTEGER NOT NULL REFERENCES restaurant(restaurant_id) ON DELETE CASCADE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (user_id, restaurant_id)
);

-- 8. ORDER（訂單）
CREATE TABLE "order" (
    order_id SERIAL PRIMARY KEY,
    user_id INTEGER NOT NULL REFERENCES "user"(user_id) ON DELETE RESTRICT,
    restaurant_id INTEGER NOT NULL REFERENCES restaurant(restaurant_id) ON DELETE RESTRICT,
    order_time TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    status VARCHAR(20) DEFAULT 'paid' CHECK (status IN ('paid', 'preparing', 'ready', 'completed', 'cancelled')),
    total_price INTEGER NOT NULL CHECK (total_price >= 0),
    note VARCHAR(200)
);

-- 9. ORDER_DETAIL（訂單明細）
CREATE TABLE order_detail (
    order_id INTEGER NOT NULL REFERENCES "order"(order_id) ON DELETE CASCADE,
    item_id INTEGER NOT NULL REFERENCES menu(item_id) ON DELETE RESTRICT,
    quantity INTEGER NOT NULL CHECK (quantity >= 1),
    unit_price INTEGER NOT NULL CHECK (unit_price >= 0),
    note VARCHAR(100),
    PRIMARY KEY (order_id, item_id)
);

-- 10. PAYMENT（付款）
CREATE TABLE payment (
    payment_id SERIAL PRIMARY KEY,
    order_id INTEGER NOT NULL UNIQUE REFERENCES "order"(order_id) ON DELETE CASCADE,
    method VARCHAR(20) NOT NULL CHECK (method IN ('credit_card', 'mobile_pay', 'cash')),
    status VARCHAR(20) DEFAULT 'success' CHECK (status IN ('success', 'failed', 'pending')),
    payment_time TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 11. REVIEW（評價）
CREATE TABLE review (
    review_id SERIAL PRIMARY KEY,
    user_id INTEGER NOT NULL REFERENCES "user"(user_id) ON DELETE CASCADE,
    restaurant_id INTEGER NOT NULL REFERENCES restaurant(restaurant_id) ON DELETE CASCADE,
    rating INTEGER NOT NULL CHECK (rating >= 1 AND rating <= 5),
    comment VARCHAR(200),
    review_time TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE (user_id, restaurant_id)  -- 每人對每餐廳只能評價一次
);

-- 建立索引（效能優化）
CREATE INDEX idx_order_user ON "order"(user_id);
CREATE INDEX idx_order_restaurant ON "order"(restaurant_id);
CREATE INDEX idx_order_status ON "order"(status);
CREATE INDEX idx_order_time ON "order"(order_time);
CREATE INDEX idx_menu_restaurant ON menu(restaurant_id);
CREATE INDEX idx_restaurant_category ON restaurant(category_id);
CREATE INDEX idx_review_restaurant ON review(restaurant_id);
CREATE INDEX idx_payment_status ON payment(status);

-- 用於分析的複合索引
CREATE INDEX idx_order_restaurant_time ON "order"(restaurant_id, order_time);
CREATE INDEX idx_order_user_time ON "order"(user_id, order_time);
