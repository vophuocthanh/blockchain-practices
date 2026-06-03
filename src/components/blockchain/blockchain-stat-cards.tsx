import type { BlockchainStats } from '@/types/blockchain';
import { Blocks, GitFork, Package, ShieldCheck, Activity, Cpu } from 'lucide-react';

interface BlockchainStatCardsProps {
  stats: BlockchainStats;
}

const STAT_ITEMS = [
  {
    key: 'totalBlocks' as const,
    label: 'Tổng Khối (Blocks)',
    icon: Blocks,
    format: (v: number) => v.toLocaleString(),
  },
  {
    key: 'totalTransactions' as const,
    label: 'Giao Dịch',
    icon: GitFork,
    format: (v: number) => v.toLocaleString(),
  },
  {
    key: 'activeProducts' as const,
    label: 'Sản Phẩm Đang Theo Dõi',
    icon: Package,
    format: (v: number) => v.toLocaleString(),
  },
  {
    key: 'verifiedCertifications' as const,
    label: 'Chứng Nhận Đã Xác Thực',
    icon: ShieldCheck,
    format: (v: number) => v.toLocaleString(),
  },
  {
    key: 'averageBlockTime' as const,
    label: 'Thời Gian Tạo Khối TB',
    icon: Activity,
    format: (v: number) => `${v}s`,
  },
  {
    key: 'networkHashRate' as const,
    label: 'Hash Rate Mạng Lưới',
    icon: Cpu,
    format: (v: string) => v,
  },
] as const;

export function BlockchainStatCards({ stats }: BlockchainStatCardsProps) {
  return (
    <div className="grid grid-cols-2 gap-3 lg:grid-cols-3 xl:grid-cols-6">
      {STAT_ITEMS.map(({ key, label, icon: Icon, format }) => (
        <div
          key={key}
          className="flex flex-col gap-2 rounded-xl border border-emerald-500/20 bg-zinc-900/80 p-4 backdrop-blur-sm transition-colors hover:border-emerald-500/40"
        >
          <div className="flex items-center gap-2">
            <Icon className="size-4 text-emerald-400" />
            <span className="text-xs font-medium text-zinc-400">{label}</span>
          </div>
          <span className="text-xl font-bold text-white tabular-nums">
            {format(stats[key] as never)}
          </span>
        </div>
      ))}
    </div>
  );
}
