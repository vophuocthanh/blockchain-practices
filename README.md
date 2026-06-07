# 🌾 AgriChain Blockchain

**Blockchain Solutions for a Secure and Transparent Agricultural Supply Chain**

Nền tảng truy xuất nguồn gốc nông sản sử dụng công nghệ **Blockchain** kết hợp **Trợ Lý AI** để đảm bảo tính minh bạch, an toàn và không thể thay đổi của dữ liệu chuỗi cung ứng nông nghiệp.

---

## ✨ Tính Năng Chính

### 🔗 Blockchain Dashboard

- **Thống kê thời gian thực:** Tổng số khối, giao dịch, sản phẩm, chứng nhận
- **Trình duyệt khối (Block Explorer):** Xem chi tiết từng khối, Merkle Root, Gas
- **Trình duyệt giao dịch:** Tìm kiếm, lọc theo hành động/trạng thái/sản phẩm
- **Danh sách Validator:** Stake, Uptime, Reputation, Blocks Validated

### 📦 Truy Xuất Nguồn Gốc Sản Phẩm

- **9 giai đoạn chuỗi cung ứng:** Thu Hoạch → Chế Biến → Đóng Gói → Vận Chuyển → Lưu Kho → Kiểm Định → Chứng Nhận → Giao Hàng → Bán Lẻ
- **Timeline trực quan:** Hiển thị toàn bộ hành trình sản phẩm
- **Dữ liệu môi trường:** Nhiệt độ, độ ẩm tại mỗi giai đoạn
- **Chứng nhận số:** GlobalG.A.P., VietGAP, Organic, HACCP, ISO 22000

### ⛓️ Smart Contracts (Blockchain Thực)

- **ProductRegistry.sol** — Đăng ký sản phẩm lên blockchain (immutable record)
- **SupplyChainTracker.sol** — Ghi nhận & xác minh sự kiện chuỗi cung ứng
- **MetaMask Wallet** — Ký giao dịch, xác thực người dùng
- **Hardhat Local Node** — Môi trường dev blockchain local
- **Deploy lên Testnet** — Polygon Amoy / Sepolia

### 🤖 Trợ Lý AI Tích Hợp

- **Phân tích sản phẩm:** Tra cứu thông tin chi tiết từng sản phẩm
- **Đánh giá chất lượng:** Phân tích điểm chất lượng và đề xuất cải thiện
- **Giám sát giao dịch:** Theo dõi giao dịch gần đây, phát hiện bất thường
- **Cảnh báo môi trường:** Phát hiện nhiệt độ/độ ẩm vượt ngưỡng
- **Phân tích bảo mật:** Giải thích cơ chế blockchain bảo vệ dữ liệu

---

## 🛠 Công Nghệ Sử Dụng

| Layer          | Technology                               |
| -------------- | ---------------------------------------- |
| **Frontend**   | Next.js 16, React 19, TypeScript 5       |
| **Styling**    | Tailwind CSS v4, Radix UI, shadcn        |
| **Blockchain** | Solidity, Hardhat, viem, wagmi, MetaMask |
| **Database**   | PostgreSQL (Neon) + Prisma ORM v7        |
| **AI Agent**   | Rule-based + NLP Analysis Engine         |
| **Icons**      | Lucide React                             |

---

## 🚀 Cài Đặt & Chạy

### Yêu cầu

- Node.js 20+
- pnpm
- PostgreSQL (hoặc Neon Serverless)
- MetaMask browser extension

### Bước 1: Cài đặt dependencies

```bash
# Clone repository
git clone <repo-url>
cd blockchain-project

# Cài đặt tất cả dependencies
pnpm install
```

### Bước 2: Cấu hình môi trường

```bash
# Cấu hình biến môi trường
cp .env.example .env
# Sửa DATABASE_URL trong .env (PostgreSQL connection string)
```

### Bước 3: Khởi tạo Database

```bash
# Tạo migration và generate Prisma Client
pnpm prisma migrate dev --name init
pnpm prisma generate

# Seed dữ liệu mẫu vào PostgreSQL
npx tsx prisma/seed.ts
```

### Bước 4: Chạy Fullstack (3 Terminal)

Mở **3 terminal** riêng biệt:

```bash
# ============ Terminal 1: Hardhat Local Blockchain ============
npx hardhat node
# → Hardhat node chạy tại http://127.0.0.1:8545
# → Tạo 20 tài khoản test với 10000 ETH mỗi tài khoản

# ============ Terminal 2: Deploy Smart Contracts ============
npx hardhat run scripts/deploy.ts --network localhost
# → Deploy ProductRegistry + SupplyChainTracker
# → Seed 2 sản phẩm mẫu + 3 sự kiện chuỗi cung ứng
# → In ra contract addresses

# ============ Terminal 3: Next.js Dev Server ============
pnpm dev
# → Mở http://localhost:3000
```

### Bước 5: Kết Nối MetaMask

1. Mở **MetaMask** → Settings → Networks → **Add Network (Thủ công)**
2. Nhập thông tin Hardhat Local:
   - **Network Name:** `Hardhat Localhost`
   - **RPC URL:** `http://127.0.0.1:8545`
   - **Chain ID:** `31337`
   - **Currency Symbol:** `ETH`
3. **Import tài khoản test** từ Terminal 1 (copy private key của Account #0)
4. Vào tab **Contracts** trên Dashboard → Connect Wallet
5. **Đăng ký sản phẩm** & **Ghi sự kiện** lên blockchain thật!

---

## 🧪 Chạy Unit Test Smart Contracts

```bash
# Chạy toàn bộ test (9 tests)
npx hardhat test

# Chạy test + gas report
REPORT_GAS=true npx hardhat test
```

---

## 🌐 Deploy Lên Testnet (Polygon Amoy / Sepolia)

```bash
# 1. Thêm PRIVATE_KEY vào .env
# PRIVATE_KEY=your_wallet_private_key_here

# 2. Deploy lên Polygon Amoy
npx hardhat run scripts/deploy.ts --network polygonAmoy

# 3. Deploy lên Sepolia
npx hardhat run scripts/deploy.ts --network sepolia

# 4. Cập nhật contract addresses trong src/lib/web3.ts
# (NEXT_PUBLIC_PRODUCT_REGISTRY_ADDRESS, NEXT_PUBLIC_SUPPLY_CHAIN_TRACKER_ADDRESS)
```

---

## 📊 Cấu Trúc Dữ Liệu

```
validators          → Người xác minh mạng blockchain
blocks              → Khối blockchain (Merkle Tree)
transactions        → Giao dịch chuỗi cung ứng (có chữ ký số)
products            → Sản phẩm nông sản (8 danh mục)
supply_chain_events → Sự kiện trong chuỗi cung ứng
blockchain_stats    → Thống kê tổng hợp
```

---

## 🔌 API Endpoints

| Endpoint                              | Mô tả                        |
| ------------------------------------- | ---------------------------- |
| `GET /api/blockchain-stats`           | Thống kê blockchain          |
| `GET /api/blocks?page=&limit=`        | Danh sách khối               |
| `GET /api/blocks/:index`              | Chi tiết khối                |
| `GET /api/transactions?filters`       | Danh sách giao dịch          |
| `GET /api/transactions/:id`           | Chi tiết giao dịch           |
| `GET /api/products?search=&category=` | Danh sách sản phẩm           |
| `GET /api/products/:id`               | Chi tiết sản phẩm + timeline |
| `GET /api/validators`                 | Danh sách validator          |
| `POST /api/ai-agent`                  | Trợ lý AI phân tích dữ liệu  |

---

## ⛓️ Smart Contracts

### ProductRegistry.sol

```solidity
// Đăng ký sản phẩm nông sản (immutable record)
registerProduct(productId, name, category, origin, farmName, farmerId, harvestDate)
getProduct(productId) → Product
productExists(productId) → bool
getProductCount() → uint256
getFarmerProducts(address) → string[]
```

### SupplyChainTracker.sol

```solidity
// Ghi nhận sự kiện chuỗi cung ứng (9 giai đoạn)
recordEvent(productId, action, location, responsibleParty, temperature, humidity, notes) → bytes32
verifyEvent(productId, stepIndex)                 // Chỉ Verifier mới được xác minh
getProductEvents(productId) → SupplyChainEvent[]
getSupplyChainEvent(productId, stepIndex) → SupplyChainEvent
```

### Dashboard Tabs

| Tab              | Mô tả                                     |
| ---------------- | ----------------------------------------- |
| Tổng Quan        | Blockchain stats + latest blocks          |
| Khối (Blocks)    | Block Explorer                            |
| Giao Dịch        | Transaction Browser + Filter              |
| Sản Phẩm         | Product Traceability Timeline             |
| Validators       | Stake, Uptime, Reputation                 |
| **Contracts** 🆕 | **MetaMask + Register + Record + Verify** |
| **AI Agent** 🤖  | Chat phân tích chuỗi cung ứng             |

---

## 🤖 AI Agent

AI Agent sử dụng engine phân tích **rule-based** kết hợp với dữ liệu thực từ blockchain để:

- Phân tích hành trình sản phẩm
- Phát hiện bất thường (anomaly detection)
- Đánh giá điều kiện môi trường
- Đề xuất cải thiện chất lượng
- Giải thích cơ chế bảo mật blockchain

---

## 📝 License

MIT
