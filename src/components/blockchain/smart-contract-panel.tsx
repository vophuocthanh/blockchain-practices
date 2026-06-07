"use client";

import { useState } from "react";
import { useAccount } from "wagmi";
import { useProductRegistry, useSupplyChainTracker } from "@/hooks/use-contracts";
import { WalletButton } from "./wallet-button";
import { cn } from "@/lib/utils";
import {
  PackagePlus,
  GitBranch,
  ShieldCheck,
  Loader2,
  CheckCircle,
  AlertCircle,
  ExternalLink,
} from "lucide-react";

const SUPPLY_CHAIN_ACTIONS = [
  { value: 0, label: "🌾 Thu Hoạch (HARVEST)" },
  { value: 1, label: "⚙️ Chế Biến (PROCESS)" },
  { value: 2, label: "📦 Đóng Gói (PACKAGE)" },
  { value: 3, label: "🚛 Vận Chuyển (TRANSPORT)" },
  { value: 4, label: "🏪 Lưu Kho (STORE)" },
  { value: 5, label: "🔍 Kiểm Định (QUALITY_CHECK)" },
  { value: 6, label: "✅ Chứng Nhận (CERTIFY)" },
  { value: 7, label: "📬 Giao Hàng (DELIVER)" },
  { value: 8, label: "🛒 Bán Lẻ (RETAIL)" },
];

const PRODUCT_CATEGORIES = [
  "RICE", "COFFEE", "TEA", "FRUIT", "VEGETABLE",
  "SEAFOOD", "LIVESTOCK", "DAIRY",
];

export function SmartContractPanel() {
  const { isConnected } = useAccount();
  const { productCount, register, isRegistering } = useProductRegistry();
  const {
    trackedProductCount,
    record,
    isRecording,
    verify,
    isVerifying,
    isVerifier,
  } = useSupplyChainTracker();

  const [activeAction, setActiveAction] = useState<"register" | "record" | "verify">(
    "register"
  );
  const [txHash, setTxHash] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  // Register form
  const [regForm, setRegForm] = useState({
    productId: "",
    name: "",
    category: "RICE",
    origin: "",
    farmName: "",
    farmerId: "",
    harvestDate: "",
  });

  // Record event form
  const [eventForm, setEventForm] = useState({
    productId: "",
    action: 0,
    location: "",
    responsibleParty: "",
    temperature: "25",
    humidity: "60",
    notes: "",
  });

  // Verify form
  const [verifyForm, setVerifyForm] = useState({
    productId: "",
    stepIndex: "0",
  });

  const resetState = () => {
    setTxHash(null);
    setError(null);
    setSuccess(null);
  };

  const handleRegister = async () => {
    resetState();
    try {
      const harvestTimestamp = regForm.harvestDate
        ? BigInt(Math.floor(new Date(regForm.harvestDate).getTime() / 1000))
        : BigInt(Math.floor(Date.now() / 1000));

      const tx = await register({
        productId: regForm.productId,
        name: regForm.name,
        category: regForm.category,
        origin: regForm.origin,
        farmName: regForm.farmName,
        farmerId: regForm.farmerId,
        harvestDate: harvestTimestamp,
      });

      setTxHash(tx);
      setSuccess(`Sản phẩm "${regForm.productId}" đã được đăng ký thành công trên blockchain!`);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Lỗi đăng ký sản phẩm");
    }
  };

  const handleRecordEvent = async () => {
    resetState();
    try {
      const tempInt = Math.round(parseFloat(eventForm.temperature) * 10);
      const humidityInt = parseInt(eventForm.humidity);

      const tx = await record({
        productId: eventForm.productId,
        action: eventForm.action,
        location: eventForm.location,
        responsibleParty: eventForm.responsibleParty,
        temperature: tempInt,
        humidity: humidityInt,
        notes: eventForm.notes,
      });

      setTxHash(tx);
      setSuccess(
        `Sự kiện "${SUPPLY_CHAIN_ACTIONS[eventForm.action].label}" cho "${eventForm.productId}" đã được ghi lên blockchain!`
      );
    } catch (e) {
      setError(e instanceof Error ? e.message : "Lỗi ghi sự kiện");
    }
  };

  const handleVerify = async () => {
    resetState();
    try {
      const tx = await verify(verifyForm.productId, BigInt(verifyForm.stepIndex));
      setTxHash(tx);
      setSuccess(
        `Sự kiện #${verifyForm.stepIndex} của "${verifyForm.productId}" đã được xác minh!`
      );
    } catch (e) {
      setError(e instanceof Error ? e.message : "Lỗi xác minh");
    }
  };

  if (!isConnected) {
    return (
      <div className="flex flex-col items-center justify-center py-20 gap-6">
        <div className="flex size-16 items-center justify-center rounded-2xl bg-emerald-500/10 border border-emerald-500/20">
          <ShieldCheck className="size-8 text-emerald-400" />
        </div>
        <div className="text-center">
          <h3 className="text-lg font-semibold text-white mb-2">
            Kết nối MetaMask để tương tác với Smart Contracts
          </h3>
          <p className="text-sm text-zinc-500 mb-4">
            Bạn cần kết nối ví để đăng ký sản phẩm và ghi nhận sự kiện chuỗi cung ứng.
          </p>
          <div className="flex justify-center">
            <WalletButton />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="rounded-xl bg-zinc-800/30 border border-white/5 p-4">
          <p className="text-xs text-zinc-500">Sản phẩm trên chain</p>
          <p className="text-2xl font-bold text-white mt-1">
            {productCount?.toString() ?? "0"}
          </p>
        </div>
        <div className="rounded-xl bg-zinc-800/30 border border-white/5 p-4">
          <p className="text-xs text-zinc-500">Sản phẩm tracked</p>
          <p className="text-2xl font-bold text-white mt-1">
            {trackedProductCount?.toString() ?? "0"}
          </p>
        </div>
        <div className="rounded-xl bg-zinc-800/30 border border-white/5 p-4">
          <p className="text-xs text-zinc-500">Mạng</p>
          <p className="text-sm font-bold text-emerald-400 mt-1">Hardhat Local</p>
        </div>
        <div className="rounded-xl bg-zinc-800/30 border border-white/5 p-4">
          <p className="text-xs text-zinc-500">Vai trò</p>
          <p className="text-sm font-bold text-emerald-400 mt-1">
            {isVerifier ? "✅ Verifier" : "👤 User"}
          </p>
        </div>
      </div>

      {/* Action Tabs */}
      <div className="flex gap-2 border-b border-white/6 pb-2">
        {[
          { key: "register" as const, label: "Đăng Ký SP", icon: PackagePlus },
          { key: "record" as const, label: "Ghi Sự Kiện", icon: GitBranch },
          { key: "verify" as const, label: "Xác Minh", icon: ShieldCheck },
        ].map(({ key, label, icon: Icon }) => (
          <button
            key={key}
            type="button"
            onClick={() => {
              setActiveAction(key);
              resetState();
            }}
            className={cn(
              "flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition",
              activeAction === key
                ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
                : "text-zinc-500 hover:text-zinc-300"
            )}
          >
            <Icon className="size-4" />
            {label}
          </button>
        ))}
      </div>

      {/* Tx Result */}
      {(txHash || error || success) && (
        <div
          className={cn(
            "rounded-xl border p-4",
            error
              ? "border-red-500/20 bg-red-500/5"
              : "border-emerald-500/20 bg-emerald-500/5"
          )}
        >
          {error && (
            <div className="flex items-start gap-3">
              <AlertCircle className="size-5 text-red-400 mt-0.5 shrink-0" />
              <div>
                <p className="text-sm font-medium text-red-400">Lỗi giao dịch</p>
                <p className="text-xs text-red-300/80 mt-1">{error}</p>
              </div>
            </div>
          )}
          {success && (
            <div className="flex items-start gap-3">
              <CheckCircle className="size-5 text-emerald-400 mt-0.5 shrink-0" />
              <div>
                <p className="text-sm font-medium text-emerald-400">Thành công!</p>
                <p className="text-xs text-emerald-300/80 mt-1">{success}</p>
              </div>
            </div>
          )}
          {txHash && (
            <a
              href={`https://sepolia.etherscan.io/tx/${txHash}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 mt-2 text-xs text-zinc-400 hover:text-emerald-400 transition"
            >
              <ExternalLink className="size-3" />
              View on Explorer: {txHash.slice(0, 10)}...
            </a>
          )}
        </div>
      )}

      {/* Register Product Form */}
      {activeAction === "register" && (
        <div className="rounded-xl bg-zinc-800/20 border border-white/5 p-6 space-y-4">
          <h3 className="text-base font-semibold text-white flex items-center gap-2">
            <PackagePlus className="size-5 text-emerald-400" />
            Đăng Ký Sản Phẩm Mới
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <input
              className="w-full rounded-lg bg-zinc-800/50 border border-white/10 px-3 py-2 text-sm text-zinc-200 placeholder:text-zinc-600 focus:outline-none focus:border-emerald-500/50"
              placeholder="Mã SP (vd: PROD-RICE-001)"
              value={regForm.productId}
              onChange={(e) => setRegForm({ ...regForm, productId: e.target.value })}
            />
            <input
              className="w-full rounded-lg bg-zinc-800/50 border border-white/10 px-3 py-2 text-sm text-zinc-200 placeholder:text-zinc-600 focus:outline-none focus:border-emerald-500/50"
              placeholder="Tên sản phẩm"
              value={regForm.name}
              onChange={(e) => setRegForm({ ...regForm, name: e.target.value })}
            />
            <select
              className="w-full rounded-lg bg-zinc-800/50 border border-white/10 px-3 py-2 text-sm text-zinc-200 focus:outline-none focus:border-emerald-500/50"
              value={regForm.category}
              onChange={(e) => setRegForm({ ...regForm, category: e.target.value })}
            >
              {PRODUCT_CATEGORIES.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
            <input
              className="w-full rounded-lg bg-zinc-800/50 border border-white/10 px-3 py-2 text-sm text-zinc-200 placeholder:text-zinc-600 focus:outline-none focus:border-emerald-500/50"
              placeholder="Nguồn gốc (vd: Cần Thơ, Vietnam)"
              value={regForm.origin}
              onChange={(e) => setRegForm({ ...regForm, origin: e.target.value })}
            />
            <input
              className="w-full rounded-lg bg-zinc-800/50 border border-white/10 px-3 py-2 text-sm text-zinc-200 placeholder:text-zinc-600 focus:outline-none focus:border-emerald-500/50"
              placeholder="Tên trang trại"
              value={regForm.farmName}
              onChange={(e) => setRegForm({ ...regForm, farmName: e.target.value })}
            />
            <input
              className="w-full rounded-lg bg-zinc-800/50 border border-white/10 px-3 py-2 text-sm text-zinc-200 placeholder:text-zinc-600 focus:outline-none focus:border-emerald-500/50"
              placeholder="Mã nông dân (vd: FARMER-001)"
              value={regForm.farmerId}
              onChange={(e) => setRegForm({ ...regForm, farmerId: e.target.value })}
            />
            <input
              type="date"
              className="w-full rounded-lg bg-zinc-800/50 border border-white/10 px-3 py-2 text-sm text-zinc-200 focus:outline-none focus:border-emerald-500/50"
              value={regForm.harvestDate}
              onChange={(e) => setRegForm({ ...regForm, harvestDate: e.target.value })}
            />
          </div>
          <button
            type="button"
            onClick={handleRegister}
            disabled={isRegistering || !regForm.productId || !regForm.name}
            className="flex items-center gap-2 rounded-lg bg-gradient-to-r from-emerald-500 to-emerald-600 px-4 py-2.5 text-sm font-medium text-white disabled:opacity-50 transition"
          >
            {isRegistering ? <Loader2 className="size-4 animate-spin" /> : <PackagePlus className="size-4" />}
            {isRegistering ? "Đang gửi giao dịch..." : "Đăng Ký Lên Blockchain"}
          </button>
        </div>
      )}

      {/* Record Event Form */}
      {activeAction === "record" && (
        <div className="rounded-xl bg-zinc-800/20 border border-white/5 p-6 space-y-4">
          <h3 className="text-base font-semibold text-white flex items-center gap-2">
            <GitBranch className="size-5 text-emerald-400" />
            Ghi Nhận Sự Kiện Chuỗi Cung Ứng
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <input
              className="w-full rounded-lg bg-zinc-800/50 border border-white/10 px-3 py-2 text-sm text-zinc-200 placeholder:text-zinc-600 focus:outline-none focus:border-emerald-500/50"
              placeholder="Mã sản phẩm (vd: PROD-RICE-001)"
              value={eventForm.productId}
              onChange={(e) => setEventForm({ ...eventForm, productId: e.target.value })}
            />
            <select
              className="w-full rounded-lg bg-zinc-800/50 border border-white/10 px-3 py-2 text-sm text-zinc-200 focus:outline-none focus:border-emerald-500/50"
              value={eventForm.action}
              onChange={(e) => setEventForm({ ...eventForm, action: parseInt(e.target.value) })}
            >
              {SUPPLY_CHAIN_ACTIONS.map((a) => (
                <option key={a.value} value={a.value}>{a.label}</option>
              ))}
            </select>
            <input
              className="w-full rounded-lg bg-zinc-800/50 border border-white/10 px-3 py-2 text-sm text-zinc-200 placeholder:text-zinc-600 focus:outline-none focus:border-emerald-500/50"
              placeholder="Địa điểm (vd: Cần Thơ, Vietnam)"
              value={eventForm.location}
              onChange={(e) => setEventForm({ ...eventForm, location: e.target.value })}
            />
            <input
              className="w-full rounded-lg bg-zinc-800/50 border border-white/10 px-3 py-2 text-sm text-zinc-200 placeholder:text-zinc-600 focus:outline-none focus:border-emerald-500/50"
              placeholder="Bên chịu trách nhiệm"
              value={eventForm.responsibleParty}
              onChange={(e) => setEventForm({ ...eventForm, responsibleParty: e.target.value })}
            />
            <input
              type="number"
              step="0.1"
              className="w-full rounded-lg bg-zinc-800/50 border border-white/10 px-3 py-2 text-sm text-zinc-200 placeholder:text-zinc-600 focus:outline-none focus:border-emerald-500/50"
              placeholder="Nhiệt độ (°C)"
              value={eventForm.temperature}
              onChange={(e) => setEventForm({ ...eventForm, temperature: e.target.value })}
            />
            <input
              type="number"
              className="w-full rounded-lg bg-zinc-800/50 border border-white/10 px-3 py-2 text-sm text-zinc-200 placeholder:text-zinc-600 focus:outline-none focus:border-emerald-500/50"
              placeholder="Độ ẩm (%)"
              value={eventForm.humidity}
              onChange={(e) => setEventForm({ ...eventForm, humidity: e.target.value })}
            />
            <input
              className="w-full sm:col-span-2 rounded-lg bg-zinc-800/50 border border-white/10 px-3 py-2 text-sm text-zinc-200 placeholder:text-zinc-600 focus:outline-none focus:border-emerald-500/50"
              placeholder="Ghi chú"
              value={eventForm.notes}
              onChange={(e) => setEventForm({ ...eventForm, notes: e.target.value })}
            />
          </div>
          <button
            type="button"
            onClick={handleRecordEvent}
            disabled={isRecording || !eventForm.productId || !eventForm.location}
            className="flex items-center gap-2 rounded-lg bg-gradient-to-r from-emerald-500 to-emerald-600 px-4 py-2.5 text-sm font-medium text-white disabled:opacity-50 transition"
          >
            {isRecording ? <Loader2 className="size-4 animate-spin" /> : <GitBranch className="size-4" />}
            {isRecording ? "Đang gửi giao dịch..." : "Ghi Lên Blockchain"}
          </button>
        </div>
      )}

      {/* Verify Event Form */}
      {activeAction === "verify" && (
        <div className="rounded-xl bg-zinc-800/20 border border-white/5 p-6 space-y-4">
          <h3 className="text-base font-semibold text-white flex items-center gap-2">
            <ShieldCheck className="size-5 text-emerald-400" />
            Xác Minh Sự Kiện (Verifier)
          </h3>
          {!isVerifier && (
            <p className="text-xs text-amber-400 bg-amber-500/10 rounded-lg p-3 border border-amber-500/20">
              ⚠️ Bạn không có quyền Verifier. Chỉ Verifier mới có thể xác minh sự kiện.
            </p>
          )}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <input
              className="w-full rounded-lg bg-zinc-800/50 border border-white/10 px-3 py-2 text-sm text-zinc-200 placeholder:text-zinc-600 focus:outline-none focus:border-emerald-500/50"
              placeholder="Mã sản phẩm"
              value={verifyForm.productId}
              onChange={(e) => setVerifyForm({ ...verifyForm, productId: e.target.value })}
            />
            <input
              type="number"
              min="0"
              className="w-full rounded-lg bg-zinc-800/50 border border-white/10 px-3 py-2 text-sm text-zinc-200 placeholder:text-zinc-600 focus:outline-none focus:border-emerald-500/50"
              placeholder="Chỉ số bước (0, 1, 2...)"
              value={verifyForm.stepIndex}
              onChange={(e) => setVerifyForm({ ...verifyForm, stepIndex: e.target.value })}
            />
          </div>
          <button
            type="button"
            onClick={handleVerify}
            disabled={isVerifying || !isVerifier || !verifyForm.productId}
            className="flex items-center gap-2 rounded-lg bg-gradient-to-r from-emerald-500 to-emerald-600 px-4 py-2.5 text-sm font-medium text-white disabled:opacity-50 transition"
          >
            {isVerifying ? <Loader2 className="size-4 animate-spin" /> : <ShieldCheck className="size-4" />}
            {isVerifying ? "Đang xác minh..." : "Xác Minh"}
          </button>
        </div>
      )}
    </div>
  );
}
