import type {
  Product,
  Transaction,
  SupplyChainEvent,
  BlockchainStats,
} from "@/types/blockchain";
import { ACTION_LABELS, CATEGORY_LABELS } from "@/lib/blockchain-data";

export interface AIResponse {
  answer: string;
  insights?: string[];
  suggestions?: string[];
  dataContext?: Record<string, unknown>;
}

// ==================== SUPPLY CHAIN ANALYSIS ====================

function analyzeProductJourney(product: Product): string[] {
  const insights: string[] = [];
  const events = product.supplyChain;

  if (events.length === 0) {
    insights.push("⚠️ Sản phẩm chưa có sự kiện chuỗi cung ứng nào được ghi nhận.");
    return insights;
  }

  const stageSet = new Set<string>(events.map((e) => e.action));
  const fullChain: string[] = [
    "HARVEST",
    "PROCESS",
    "PACKAGE",
    "TRANSPORT",
    "STORE",
    "QUALITY_CHECK",
    "CERTIFY",
    "DELIVER",
    "RETAIL",
  ];
  const missingStages = fullChain.filter((s) => !stageSet.has(s));

  if (missingStages.length > 0) {
    insights.push(
      `📋 Còn ${missingStages.length} giai đoạn chưa hoàn thành: ${missingStages.map((s) => ACTION_LABELS[s] || s).join(", ")}.`
    );
  }

  const verifiedEvents = events.filter((e) => e.verified);
  const unverifiedEvents = events.filter((e) => !e.verified);
  if (unverifiedEvents.length > 0) {
    insights.push(
      `⚠️ Có ${unverifiedEvents.length}/${events.length} sự kiện chưa được xác minh trên blockchain.`
    );
  }
  if (verifiedEvents.length === events.length && events.length > 0) {
    insights.push(
      "✅ Tất cả sự kiện trong chuỗi cung ứng đã được xác minh trên blockchain."
    );
  }

  return insights;
}

function analyzeEnvironmentalConditions(events: SupplyChainEvent[]): string[] {
  const insights: string[] = [];

  for (const event of events) {
    if (event.temperature !== undefined) {
      if (event.temperature > 30) {
        insights.push(
          `🌡️ Nhiệt độ cao (${event.temperature}°C) tại "${event.location}" - giai đoạn ${ACTION_LABELS[event.action] || event.action}. Cần kiểm soát nhiệt độ bảo quản.`
        );
      }
      if (event.temperature < 2 && event.action === "TRANSPORT") {
        insights.push(
          `❄️ Nhiệt độ thấp (${event.temperature}°C) khi vận chuyển - đảm bảo không ảnh hưởng chất lượng sản phẩm.`
        );
      }
    }
    if (event.humidity !== undefined && event.humidity > 75) {
      insights.push(
        `💧 Độ ẩm cao (${event.humidity}%) tại "${event.location}" - giai đoạn ${ACTION_LABELS[event.action] || event.action}. Nguy cơ nấm mốc, cần kiểm tra.`
      );
    }
  }

  return insights;
}

function generateQualityAssessment(product: Product): string {
  if (product.qualityScore >= 95) return "Xuất sắc - Đạt chuẩn xuất khẩu cao cấp";
  if (product.qualityScore >= 85) return "Tốt - Đạt chuẩn thương mại";
  if (product.qualityScore >= 70) return "Khá - Cần cải thiện một số điểm";
  return "Trung bình - Cần xem xét lại quy trình";
}

function detectAnomalies(
  events: SupplyChainEvent[]
): string[] {
  const anomalies: string[] = [];
  if (events.length < 2) return anomalies;

  for (let i = 1; i < events.length; i++) {
    const prev = events[i - 1];
    const curr = events[i];
    const timeDiff =
      (curr.timestamp - prev.timestamp) / (1000 * 60 * 60);

    if (timeDiff > 168) {
      anomalies.push(
        `⏱️ Khoảng cách ${Math.round(timeDiff / 24)} ngày giữa "${ACTION_LABELS[prev.action]}" và "${ACTION_LABELS[curr.action]}". Thời gian chờ quá dài, cần tối ưu.`
      );
    }

    if (
      prev.temperature !== undefined &&
      curr.temperature !== undefined &&
      Math.abs(curr.temperature - prev.temperature) > 15
    ) {
      anomalies.push(
        `🌡️ Biến động nhiệt độ lớn (${prev.temperature}°C → ${curr.temperature}°C) giữa "${ACTION_LABELS[prev.action]}" và "${ACTION_LABELS[curr.action]}". Nguy cơ sốc nhiệt.`
      );
    }
  }

  return anomalies;
}

// ==================== BLOCKCHAIN ANALYSIS ====================

function analyzeBlockchainStats(stats: BlockchainStats): string[] {
  const insights: string[] = [];

  if (stats.pendingTransactions > 0) {
    insights.push(
      `⏳ Có ${stats.pendingTransactions} giao dịch đang chờ xác nhận trên mạng.`
    );
  }
  if (stats.averageBlockTime > 15) {
    insights.push(
      `🐢 Thời gian tạo khối trung bình ${stats.averageBlockTime}s - cao hơn mức tối ưu. Cần kiểm tra hiệu suất validator.`
    );
  }
  insights.push(
    `📊 Tổng ${stats.totalBlocks} khối với ${stats.totalTransactions} giao dịch đã được xác nhận.`
  );
  insights.push(
    `🛡️ ${stats.validatorsCount} validators đang bảo vệ mạng lưới.`
  );
  insights.push(
    `📦 ${stats.activeProducts} sản phẩm đang được theo dõi trên blockchain.`
  );

  return insights;
}

// ==================== MAIN AI ENGINE ====================

export async function processAIQuery(
  query: string,
  context?: {
    products?: Product[];
    transactions?: Transaction[];
    stats?: BlockchainStats;
  }
): Promise<AIResponse> {
  const q = query.toLowerCase().trim();

  // ---- PRODUCT INQUIRY ----
  const productMatch = q.match(/sản phẩm\s+(\S+)/i) || q.match(/product\s+(\S+)/i);
  if (productMatch && context?.products) {
    const productId = productMatch[1].toUpperCase();
    const product = context.products.find(
      (p) => p.id.toUpperCase() === productId || p.name.toLowerCase().includes(q)
    );

    if (product) {
      const journeyInsights = analyzeProductJourney(product);
      const envInsights = analyzeEnvironmentalConditions(product.supplyChain);
      const anomalies = detectAnomalies(product.supplyChain);
      const quality = generateQualityAssessment(product);

      return {
        answer: `## 📦 Phân tích sản phẩm: ${product.name}

**Loại:** ${CATEGORY_LABELS[product.category] || product.category}
**Nguồn gốc:** ${product.origin} | **Trang trại:** ${product.farmName}
**Trạng thái hiện tại:** ${ACTION_LABELS[product.currentStatus] || product.currentStatus}
**Điểm chất lượng:** ${product.qualityScore}/100 - ${quality}
**Chứng nhận:** ${product.certifications.join(", ")}
**Chủ sở hữu hiện tại:** ${product.currentHolder}
**Tổng giao dịch trên blockchain:** ${product.totalTransactions}`,
        insights: [...journeyInsights, ...envInsights, ...anomalies],
        suggestions: [
          "Bạn có thể xem chi tiết từng giai đoạn trong tab 'Sản Phẩm'.",
          "Kiểm tra các chứng nhận còn hiệu lực của sản phẩm.",
          "Theo dõi nhiệt độ và độ ẩm trong quá trình vận chuyển.",
        ],
        dataContext: { productId: product.id, productName: product.name },
      };
    }
  }

  // ---- SUPPLY CHAIN OVERVIEW ----
  if (
    q.includes("chuỗi cung ứng") ||
    q.includes("supply chain") ||
    q.includes("tổng quan")
  ) {
    const allEvents =
      context?.products?.flatMap((p) => p.supplyChain) ?? [];
    const verifiedCount = allEvents.filter((e) => e.verified).length;
    const totalEvents = allEvents.length;

    return {
      answer: `## 🔗 Tổng quan Chuỗi Cung Ứng Nông Sản

Hệ thống đang theo dõi **${context?.products?.length ?? 0} sản phẩm** với **${totalEvents} sự kiện** trên blockchain.

- ✅ **${verifiedCount}/${totalEvents}** sự kiện đã được xác minh
- 📍 Các giai đoạn: ${Object.values(ACTION_LABELS).join(" → ")}
- 🌾 Danh mục sản phẩm: ${Object.values(CATEGORY_LABELS).join(", ")}`,
      insights: [
        "Blockchain đảm bảo tính minh bạch và không thể thay đổi của dữ liệu chuỗi cung ứng.",
        "Mỗi giao dịch được ký số và lưu trữ vĩnh viễn trên blockchain.",
        "Người tiêu dùng có thể truy xuất toàn bộ hành trình sản phẩm.",
      ],
      suggestions: [
        "Xem chi tiết sản phẩm: 'sản phẩm PROD-RICE-001'",
        "Phân tích chất lượng: 'chất lượng sản phẩm'",
        "Kiểm tra giao dịch gần đây: 'giao dịch gần đây'",
      ],
    };
  }

  // ---- QUALITY ANALYSIS ----
  if (q.includes("chất lượng") || q.includes("quality")) {
    const products = context?.products ?? [];
    const avgQuality =
      products.length > 0
        ? products.reduce((sum, p) => sum + p.qualityScore, 0) / products.length
        : 0;
    const topProducts = [...products]
      .sort((a, b) => b.qualityScore - a.qualityScore)
      .slice(0, 3);
    const lowProducts = products.filter((p) => p.qualityScore < 90);

    return {
      answer: `## 🏆 Phân Tích Chất Lượng Sản Phẩm

**Điểm chất lượng trung bình:** ${avgQuality.toFixed(1)}/100

**Top 3 sản phẩm chất lượng cao nhất:**
${topProducts.map((p) => `- ${p.name}: ${p.qualityScore}/100 (${p.certifications.length} chứng nhận)`).join("\n")}

${lowProducts.length > 0 ? `⚠️ Có ${lowProducts.length} sản phẩm dưới 90 điểm, cần xem xét cải thiện.` : "✅ Tất cả sản phẩm đều đạt chất lượng tốt."}`,
      insights: [
        "Chất lượng sản phẩm được đánh giá dựa trên dữ liệu blockchain minh bạch.",
        "Chứng nhận (GlobalG.A.P., Organic, VietGAP...) được lưu trữ trên blockchain.",
        "Điểm chất lượng phản ánh toàn bộ hành trình từ thu hoạch đến bán lẻ.",
      ],
      suggestions: [
        "Xem sản phẩm cụ thể: 'sản phẩm PROD-RICE-001'",
        "Kiểm tra chứng nhận của từng sản phẩm.",
        "Phân tích yếu tố môi trường ảnh hưởng đến chất lượng.",
      ],
    };
  }

  // ---- RECENT TRANSACTIONS ----
  if (q.includes("giao dịch") || q.includes("transaction")) {
    const txs = context?.transactions ?? [];
    const recentTxs = [...txs]
      .sort((a, b) => b.timestamp - a.timestamp)
      .slice(0, 5);

    return {
      answer: `## 💳 Giao Dịch Gần Đây

Tổng số giao dịch: **${txs.length}**

**5 giao dịch mới nhất:**
${recentTxs
          .map(
            (tx) =>
              `- \`${tx.id}\` | ${ACTION_LABELS[tx.action]} | ${tx.productId} | ${tx.status === "success" ? "✅" : tx.status === "pending" ? "⏳" : "❌"}`
          )
          .join("\n")}`,
      insights: [
        "Mỗi giao dịch được ký số và lưu trên blockchain.",
        "Hash giao dịch đảm bảo tính toàn vẹn dữ liệu.",
        "Phí giao dịch được tính bằng token nội bộ.",
      ],
      suggestions: [
        "Lọc giao dịch theo sản phẩm: tab 'Giao Dịch'.",
        "Xem chi tiết giao dịch để kiểm tra chữ ký số.",
        "Theo dõi trạng thái pending để phát hiện tắc nghẽn.",
      ],
    };
  }

  // ---- BLOCKCHAIN SECURITY ----
  if (
    q.includes("bảo mật") ||
    q.includes("security") ||
    q.includes("minh bạch") ||
    q.includes("transparent")
  ) {
    return {
      answer: `## 🔐 Bảo Mật & Minh Bạch Blockchain

**AgriChain** sử dụng công nghệ blockchain để đảm bảo:

1. **Tính minh bạch:** Mọi giao dịch trong chuỗi cung ứng đều được ghi lại công khai.
2. **Không thể thay đổi:** Dữ liệu sau khi ghi vào blockchain không thể sửa đổi.
3. **Phi tập trung:** ${context?.stats?.validatorsCount ?? 4} validators xác minh mỗi giao dịch.
4. **Chữ ký số:** Mỗi giao dịch được ký bởi bên tham gia.
5. **Merkle Tree:** Cấu trúc dữ liệu đảm bảo tính toàn vẹn của khối.`,
      insights: [
        "Hash của mỗi khối liên kết với khối trước, tạo thành chuỗi không thể phá vỡ.",
        "Validators phải stake token để tham gia xác minh giao dịch.",
        "Nếu validator gian lận, họ sẽ bị slashed (mất stake).",
      ],
      suggestions: [
        "Xem danh sách validators trong tab 'Validators'.",
        "Kiểm tra chi tiết block để xem Merkle Root.",
        "Xác minh chữ ký số của bất kỳ giao dịch nào.",
      ],
    };
  }

  // ---- DEFAULT / GENERAL HELP ----
  if (q.includes("help") || q.includes("giúp") || q.includes("hướng dẫn")) {
    return {
      answer: `## 🤖 Trợ Lý AI AgriChain

Tôi là trợ lý AI chuyên phân tích dữ liệu chuỗi cung ứng nông sản trên blockchain. Tôi có thể giúp bạn:

- 🔍 **Tra cứu sản phẩm:** \`sản phẩm PROD-RICE-001\`
- 📊 **Phân tích chất lượng:** \`chất lượng sản phẩm\`
- 💳 **Kiểm tra giao dịch:** \`giao dịch gần đây\`
- 🔗 **Tổng quan chuỗi cung ứng:** \`chuỗi cung ứng\`
- 🔐 **Bảo mật blockchain:** \`bảo mật\``,
      suggestions: [
        "Hãy thử hỏi: 'sản phẩm PROD-COFFEE-002'",
        "Hãy thử hỏi: 'chất lượng sản phẩm'",
        "Hãy thử hỏi: 'chuỗi cung ứng'",
      ],
    };
  }

  // ---- FALLBACK ----
  return {
    answer: `## 🤖 Trợ Lý AI AgriChain

Cảm ơn câu hỏi của bạn! Tôi là trợ lý AI cho hệ thống **AgriChain Blockchain** - nền tảng truy xuất nguồn gốc nông sản minh bạch.

Tôi có thể giúp bạn phân tích:
- **Sản phẩm cụ thể:** Hãy thử \`sản phẩm PROD-RICE-001\`
- **Chất lượng tổng thể:** Hãy thử \`chất lượng sản phẩm\`
- **Giao dịch gần đây:** Hãy thử \`giao dịch gần đây\`
- **Bảo mật blockchain:** Hãy thử \`bảo mật\`

Gõ \`help\` để xem tất cả các chức năng.`,
    suggestions: [
      "sản phẩm PROD-RICE-001",
      "chất lượng sản phẩm",
      "chuỗi cung ứng",
      "giao dịch gần đây",
      "bảo mật",
    ],
  };
}
