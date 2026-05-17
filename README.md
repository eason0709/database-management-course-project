# MiniEats 校園點餐系統

MiniEats 是一個以校園與周邊商圈為情境的線上訂餐系統。專案包含 Flask 後端 API、PostgreSQL 關聯式資料庫、MongoDB 行為紀錄模組、React 網頁前端，以及可選用的 Python CLI 前端。

本 README 依照目前專案檔案整理，重點是區分「目前前端可操作的功能」與「後端已有 API 但尚未整合到前端的功能」，避免把尚未執行或未串接的功能寫成已完成。

## 專案內容依據

| 內容 | 依據檔案 |
|---|---|
| 後端 API 與系統啟動方式 | `server.py` |
| PostgreSQL 操作與資料查詢 | `db.py` |
| MongoDB 搜尋與瀏覽紀錄 | `mongo.py` |
| React 前端頁面與操作流程 | `frontend/src/App.jsx` |
| React API 呼叫項目 | `frontend/src/api.js` |
| 資料庫結構 | `schema.sql` |
| 測試資料 | `seed.sql` |
| Python 套件 | `requirements.txt` |
| 前端套件與啟動指令 | `frontend/package.json`、`frontend/vite.config.js` |

## 系統架構

```text
React 網頁前端
frontend/
        |
        | HTTP API
        v
Flask 後端
server.py
        |
        |---------------- PostgreSQL
        |                 schema.sql、seed.sql、db.py
        |
        |---------------- MongoDB
                          mongo.py
```

專案中也包含 `client.py`，可用命令列介面操作部分系統功能。主要展示建議以 React 前端搭配 Flask 後端為主。

## 目前主要功能

### 使用者端已整合到 React 前端的功能

| 功能 | 狀態 | 相關檔案 |
|---|---|---|
| 使用者註冊 | 已整合 | `frontend/src/App.jsx`、`frontend/src/api.js`、`server.py` |
| 使用者登入 | 已整合 | `frontend/src/App.jsx`、`frontend/src/api.js`、`server.py` |
| 瀏覽餐廳 | 已整合 | `frontend/src/App.jsx`、`server.py` |
| 搜尋餐廳 | 已整合 | `frontend/src/App.jsx`、`server.py` |
| 依分類篩選餐廳 | 已整合 | `frontend/src/App.jsx`、`server.py` |
| 查看餐廳菜單 | 已整合 | `frontend/src/App.jsx`、`server.py` |
| 加入購物車 | 前端狀態功能 | `frontend/src/App.jsx` |
| 建立訂單 | 已整合 | `frontend/src/App.jsx`、`frontend/src/api.js`、`server.py` |
| 查看使用者訂單 | 已整合 | `frontend/src/App.jsx`、`frontend/src/api.js`、`server.py` |
| 新增餐廳評價 | 已整合 | `frontend/src/App.jsx`、`frontend/src/api.js`、`server.py` |
| 查看餐廳評價 | 已整合 | `frontend/src/App.jsx`、`frontend/src/api.js`、`server.py` |
| 新增收藏 | 已整合 | `frontend/src/App.jsx`、`frontend/src/api.js`、`server.py` |
| 查看收藏 | 已整合 | `frontend/src/App.jsx`、`frontend/src/api.js`、`server.py` |

### 商家端已整合到 React 前端的功能

| 功能 | 狀態 | 相關檔案 |
|---|---|---|
| 商家登入 | 已整合 | `frontend/src/App.jsx`、`frontend/src/api.js`、`server.py` |
| 查看商家餐廳 | 已整合 | `frontend/src/App.jsx`、`frontend/src/api.js`、`server.py` |
| 查看餐廳訂單 | 已整合 | `frontend/src/App.jsx`、`frontend/src/api.js`、`server.py` |
| 更新訂單狀態 | 已整合 | `frontend/src/App.jsx`、`frontend/src/api.js`、`server.py` |

### 後端已有 API 但 React 前端尚未完整整合的功能

| 功能 | 後端狀態 | 前端狀態 | 相關檔案 |
|---|---|---|---|
| 更新餐廳營業狀態 | 有 API | React 前端未明確呼叫 | `server.py`、`db.py` |
| 新增菜單項目 | 有 API | React 前端未明確呼叫 | `server.py`、`db.py` |
| 修改菜單項目 | 有 API | React 前端未明確呼叫 | `server.py`、`db.py` |
| 移除收藏 | 有 API | React API 未匯出對應函式 | `server.py`、`frontend/src/api.js` |
| 熱門餐點分析 | 有 API | React 前端未整合 | `server.py`、`db.py` |
| 餐廳營收分析 | 有 API | React 前端未整合 | `server.py`、`db.py` |
| 尖峰時段分析 | 有 API | React 前端未整合 | `server.py`、`db.py` |
| 分類統計 | 有 API | React 前端未整合 | `server.py`、`db.py` |
| 高消費使用者統計 | 有 API | React 前端未整合 | `server.py`、`db.py` |
| MongoDB 搜尋趨勢 | 有 API | React 前端未整合 | `server.py`、`mongo.py` |
| MongoDB 熱門搜尋 | 有 API | React 前端未整合 | `server.py`、`mongo.py` |
| MongoDB 最多瀏覽餐廳 | 有 API | React 前端未整合 | `server.py`、`mongo.py` |
| MongoDB 使用者行為摘要 | 有 API | React 前端未整合 | `server.py`、`mongo.py` |

## 資料庫設計

### PostgreSQL 資料表

`schema.sql` 內定義以下資料表：

| 資料表 | 用途 |
|---|---|
| `category` | 餐廳分類 |
| `admin` | 系統管理員資料 |
| `user` | 使用者帳號資料 |
| `merchant` | 商家帳號資料 |
| `restaurant` | 餐廳資料 |
| `menu` | 餐點資料 |
| `favorite` | 使用者收藏餐廳 |
| `order` | 訂單主檔 |
| `order_detail` | 訂單明細 |
| `payment` | 付款紀錄 |
| `review` | 餐廳評價 |

### MongoDB collection

`mongo.py` 主要使用以下 collection：

| Collection | 用途 |
|---|---|
| `search_logs` | 儲存使用者搜尋紀錄 |
| `view_logs` | 儲存使用者瀏覽餐廳紀錄 |

目前 MongoDB 功能主要由後端 API 處理。React 前端未提供獨立分析頁面，因此不應在報告中描述成「前端已可查看完整 NoSQL 儀表板」。

## 測試資料

`seed.sql` 包含以下測試資料：

| 類型 | 說明 |
|---|---|
| 餐廳分類 | 中式、日式、西式、飲品、甜點 |
| 管理員 | 系統管理員與審核員 |
| 商家 | 多筆商家帳號 |
| 餐廳 | 多間測試餐廳 |
| 菜單 | 各餐廳餐點資料 |
| 使用者 | 使用 `generate_series` 產生測試使用者 |
| 訂單 | 使用 `generate_series` 產生大量訂單 |
| 付款、評價、收藏 | 對應訂單與使用者行為的測試資料 |

## 安裝需求

### 後端需求

| 項目 | 版本或說明 |
|---|---|
| Python | 建議 Python 3.9 以上 |
| Flask | 後端 Web API |
| Flask-CORS | 允許前端跨來源呼叫 API |
| psycopg2-binary | 連接 PostgreSQL |
| pymongo | 連接 MongoDB |
| requests | CLI 前端呼叫 API |

Python 套件定義於 `requirements.txt`。

### 前端需求

| 項目 | 版本或說明 |
|---|---|
| Node.js | 建議使用 LTS 版本 |
| React | 網頁前端 |
| Vite | 前端開發伺服器 |

前端套件定義於 `frontend/package.json`。

### 資料庫需求

| 項目 | 用途 |
|---|---|
| PostgreSQL | 儲存使用者、商家、餐廳、菜單、訂單、付款、評價等交易資料 |
| MongoDB | 儲存搜尋與瀏覽行為紀錄 |

## 安裝與執行方式

### 下載專案

```bash
git clone <你的 GitHub repository URL>
cd minieats-full
```

若是直接下載 zip，解壓縮後進入 `minieats-full` 資料夾即可。

### 建立 PostgreSQL 資料庫

請先在 PostgreSQL 建立資料庫：

```sql
CREATE DATABASE minieats;
```

接著依序執行：

```bash
psql -U postgres -d minieats -f schema.sql
psql -U postgres -d minieats -f seed.sql
```

也可以使用 pgAdmin 手動開啟 `schema.sql` 與 `seed.sql` 執行。

### 修改 PostgreSQL 連線設定

目前 `db.py` 內含本機 PostgreSQL 設定：

```python
DB_CONFIG = {
    'host': 'localhost',
    'port': '5432',
    'database': 'minieats',
    'user': 'postgres',
    'password': 'eason9487',
}
```

上傳 GitHub 前建議不要保留個人資料庫密碼。較安全的做法是改成讀取環境變數，或至少把密碼改成範例值，例如：

```python
'password': 'your_password',
```

### 啟動 MongoDB

請先確認 MongoDB 服務正在執行。預設連線位置為：

```text
mongodb://localhost:27017/
```

資料庫名稱預設為：

```text
minieats
```

也可以透過環境變數修改：

```bash
set MONGO_URI=mongodb://localhost:27017/
set MONGO_DB=minieats
```

Windows PowerShell 可使用：

```powershell
$env:MONGO_URI="mongodb://localhost:27017/"
$env:MONGO_DB="minieats"
```

### 安裝後端套件

在專案根目錄執行：

```bash
pip install -r requirements.txt
```

### 啟動後端

```bash
python server.py
```

後端預設啟動於：

```text
http://localhost:5000
```

健康檢查 API：

```text
http://localhost:5000/api/health
```

### 安裝前端套件

另開一個終端機：

```bash
cd frontend
npm install
```

### 啟動 React 前端

```bash
npm run dev
```

前端預設啟動於：

```text
http://localhost:3000
```

`vite.config.js` 已設定 `/api` proxy 到 `http://localhost:5000`，但 `frontend/src/api.js` 目前直接使用 `http://localhost:5000/api` 作為 API base URL。

### 可選用的 CLI 前端

另開一個終端機，在專案根目錄執行：

```bash
python client.py
```

CLI 預設連線到：

```text
http://localhost:5000
```

## 測試帳號

以下帳號來自 `seed.sql`。

### 使用者帳號

| Email | 密碼 |
|---|---|
| `user1@example.com` | `pass123` |
| `user2@example.com` | `pass123` |

`seed.sql` 使用 `generate_series` 建立多個使用者，因此可依照 `user1@example.com`、`user2@example.com` 的格式測試。

### 商家帳號

| Email | 密碼 |
|---|---|
| `wang@example.com` | `pass123` |
| `lin@example.com` | `pass123` |
| `chen@example.com` | `pass123` |

## 專案結構

```text
minieats-full/
├── server.py
├── db.py
├── mongo.py
├── client.py
├── schema.sql
├── seed.sql
├── requirements.txt
├── README.md
└── frontend/
    ├── index.html
    ├── package.json
    ├── vite.config.js
    └── src/
        ├── api.js
        ├── App.jsx
        ├── index.css
        └── main.jsx
```

## 主要 API

### 使用者與商家

| Method | Endpoint | 功能 |
|---|---|---|
| POST | `/api/user/register` | 使用者註冊 |
| POST | `/api/user/login` | 使用者登入 |
| GET | `/api/user/<user_id>` | 取得使用者資料 |
| POST | `/api/merchant/login` | 商家登入 |
| GET | `/api/merchant/<merchant_id>/restaurants` | 取得商家餐廳 |

### 餐廳與菜單

| Method | Endpoint | 功能 |
|---|---|---|
| GET | `/api/restaurants` | 查詢餐廳，可搭配搜尋與分類參數 |
| GET | `/api/restaurants/<restaurant_id>` | 取得單一餐廳 |
| PUT | `/api/restaurants/<restaurant_id>/status` | 更新餐廳狀態 |
| GET | `/api/restaurants/<restaurant_id>/menu` | 取得餐廳菜單 |
| POST | `/api/restaurants/<restaurant_id>/menu` | 新增菜單項目 |
| PUT | `/api/menu/<item_id>` | 修改菜單項目 |
| GET | `/api/categories` | 取得餐廳分類 |

### 訂單、評價與收藏

| Method | Endpoint | 功能 |
|---|---|---|
| POST | `/api/orders` | 建立訂單 |
| GET | `/api/orders/user/<user_id>` | 取得使用者訂單 |
| GET | `/api/orders/<order_id>` | 取得訂單明細 |
| GET | `/api/orders/restaurant/<restaurant_id>` | 取得餐廳訂單 |
| PUT | `/api/orders/<order_id>/status` | 更新訂單狀態 |
| POST | `/api/reviews` | 新增評價 |
| GET | `/api/restaurants/<restaurant_id>/reviews` | 取得餐廳評價 |
| POST | `/api/favorites` | 新增收藏 |
| DELETE | `/api/favorites` | 移除收藏 |
| GET | `/api/favorites/<user_id>` | 取得使用者收藏 |

### 分析 API

| Method | Endpoint | 功能 |
|---|---|---|
| GET | `/api/analytics/popular-items` | 熱門餐點 |
| GET | `/api/analytics/revenue/<restaurant_id>` | 餐廳營收 |
| GET | `/api/analytics/peak-hours` | 尖峰時段 |
| GET | `/api/analytics/category-stats` | 分類統計 |
| GET | `/api/analytics/top-users` | 高消費使用者 |
| GET | `/api/analytics/search-trends` | 搜尋趨勢 |
| GET | `/api/analytics/popular-searches` | 熱門搜尋 |
| GET | `/api/analytics/most-viewed` | 最多瀏覽餐廳 |
| GET | `/api/analytics/user-behavior/<user_id>` | 使用者行為摘要 |

## 目前限制與注意事項

| 項目 | 說明 |
|---|---|
| 密碼安全 | `server.py` 使用 SHA-256 雜湊，但未使用 salt。課堂專案可接受展示用途，正式系統應使用 bcrypt、argon2 等方法 |
| PostgreSQL 密碼 | `db.py` 目前有硬編碼密碼，上傳公開 repository 前應移除或改用環境變數 |
| 管理員功能 | `schema.sql` 有 `admin` 表，但目前沒有完整管理員前端頁面 |
| Redis | 原 README 提到 Redis 選用，但目前專案檔案中未看到 Redis 實作 |
| 分析儀表板 | 後端有 analytics API，但 React 前端未整合成分析頁面 |
| 移除收藏 | 後端有 DELETE API，但 React API 匯出中沒有 `removeFavorite` |
| 菜單管理 | 後端有新增與修改菜單 API，但目前 React 前端未明確提供完整菜單管理畫面 |
| 環境設定 | 目前沒有 `.env.example`，若要公開上傳 GitHub，建議補上環境變數範例 |

## 建議不要上傳到公開 GitHub 的內容

| 類型 | 原因 |
|---|---|
| 真實資料庫密碼 | 可能洩漏個人資料庫設定 |
| 本機環境設定檔 | 可能包含個人路徑或帳號資訊 |
| `node_modules/` | 可由 `npm install` 重新產生 |
| Python 虛擬環境資料夾 | 可由 `pip install -r requirements.txt` 重新建立 |
| 資料庫 dump 檔 | 若含個資或大量測試資料，應先確認是否適合公開 |
| `__pycache__/` | Python 執行快取，不需要版本控制 |

建議新增 `.gitignore`：

```gitignore
__pycache__/
*.pyc
.env
.venv/
venv/
node_modules/
dist/
.DS_Store
*.log
```

## 報告時可描述的專案重點

本專案以線上訂餐平台為主題，使用 PostgreSQL 管理結構化交易資料，例如使用者、商家、餐廳、菜單、訂單、付款與評價；另外使用 MongoDB 儲存搜尋與瀏覽等半結構化行為紀錄。後端以 Flask 提供 REST API，前端以 React 實作使用者與商家操作介面。系統目前已能完成註冊登入、餐廳瀏覽、菜單查看、訂單建立、訂單查詢、評價與收藏等基本流程。分析功能與部分商家管理功能已在後端提供 API，但前端尚未完整整合，因此在展示時應以目前可操作的主流程為主。
