'use client';

import type { Validator } from '@/types/blockchain';
import { STATUS_COLORS } from '@/lib/blockchain-data';
import { cn } from '@/lib/utils';
import { Shield, Activity, Database, TrendingUp, CheckCircle2 } from 'lucide-react';

interface ValidatorListProps {
  validators: Validator[];
}

export function ValidatorList({ validators }: ValidatorListProps) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {validators.map((v) => (
        <div
          key={v.id}
          className="rounded-2xl border border-white/10 bg-white/[0.03] p-5 backdrop-blur-xl transition-all hover:border-emerald-500/20"
        >
          <div className="flex items-center justify-between mb-3">
            <div className="flex size-10 items-center justify-center rounded-xl bg-emerald-500/10">
              <Shield className="size-5 text-emerald-400" />
            </div>
            <span
              className={cn(
                'inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-medium',
                STATUS_COLORS[v.status],
              )}
            >
              <CheckCircle2 className="size-2.5" />
              {v.status === 'active' ? 'Hoạt Động' : v.status === 'inactive' ? 'Ngừng' : 'Phạt'}
            </span>
          </div>

          <h3 className="text-sm font-semibold text-white mb-1">{v.name}</h3>
          <p className="font-mono text-[10px] text-zinc-500 mb-4">{v.address}</p>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-1 text-[10px] text-zinc-500">
                <Database className="size-3" /> Stake
              </span>
              <span className="text-xs font-semibold text-white">
                {v.stake.toLocaleString()} ETH
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-1 text-[10px] text-zinc-500">
                <Activity className="size-3" /> Uptime
              </span>
              <span className="text-xs font-semibold text-emerald-400">{v.uptime}%</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-1 text-[10px] text-zinc-500">
                <TrendingUp className="size-3" /> Uy tín
              </span>
              <span className="text-xs font-semibold text-amber-400">{v.reputation}/100</span>
            </div>
          </div>

          <div className="mt-3 pt-3 border-t border-white/5">
            <span className="text-[10px] text-zinc-500">
              Đã xác thực <span className="text-white font-semibold">{v.blocksValidated}</span> khối
            </span>
          </div>
        </div>
      ))}
    </div>
  );
}
