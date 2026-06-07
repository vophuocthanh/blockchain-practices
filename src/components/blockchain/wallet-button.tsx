"use client";

import { useSyncExternalStore } from "react";
import { useAccount, useConnect, useDisconnect } from "wagmi";
import { cn } from "@/lib/utils";
import { Wallet, LogOut, Circle } from "lucide-react";

const useMounted = () =>
  useSyncExternalStore(
    () => () => { },
    () => true,
    () => false
  );

export function WalletButton() {
  const mounted = useMounted();
  const { address, isConnected, chainId } = useAccount();
  const { connectors, connectAsync, isPending } = useConnect();
  const { disconnect } = useDisconnect();

  if (!mounted) {
    return (
      <div className="flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-full bg-gradient-to-r from-emerald-500/30 to-emerald-600/30 text-white/50">
        <Wallet className="size-4" />
        Loading...
      </div>
    );
  }

  const handleConnect = async () => {
    const connector = connectors.find(
      (c) => c.id === "injected" || c.type === "injected" || c.type === "metaMask"
    ) ?? connectors[0];

    if (!connector) return;

    try {
      await connectAsync({ connector });
    } catch {
      // User rejected or MetaMask not available
    }
  };

  if (isConnected && address) {
    return (
      <div className="flex items-center gap-3">
        <div className="hidden sm:flex items-center gap-2 rounded-full bg-emerald-500/10 border border-emerald-500/20 px-3 py-1.5">
          <Circle className="size-2 fill-emerald-400 text-emerald-400" />
          <span className="text-xs text-emerald-400">
            {chainId === 31337 ? "Localhost" : chainId === 80002 ? "Polygon Amoy" : "Sepolia"}
          </span>
        </div>
        <div className="flex items-center gap-2 rounded-full bg-zinc-800/50 border border-white/10 px-3 py-1.5">
          <Wallet className="size-3.5 text-zinc-400" />
          <span className="font-mono text-xs text-zinc-300">
            {address.slice(0, 6)}...{address.slice(-4)}
          </span>
        </div>
        <button
          type="button"
          onClick={() => disconnect()}
          className="flex items-center gap-1 rounded-full bg-zinc-800/50 border border-white/10 px-3 py-1.5 text-xs text-zinc-400 hover:text-red-400 transition"
        >
          <LogOut className="size-3" />
          <span className="hidden sm:inline">Disconnect</span>
        </button>
      </div>
    );
  }

  return (
    <button
      type="button"
      onClick={handleConnect}
      disabled={isPending}
      className={cn(
        "flex items-center gap-2 rounded-full bg-gradient-to-r from-emerald-500 to-emerald-600 px-4 py-2 text-sm font-medium text-white shadow-lg shadow-emerald-500/20 hover:shadow-emerald-500/40 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
      )}
    >
      <Wallet className="size-4" />
      {isPending ? "Connecting..." : "Connect Wallet"}
    </button>
  );
}
