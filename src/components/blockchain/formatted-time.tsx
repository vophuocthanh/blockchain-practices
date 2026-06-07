'use client';

import { useMemo } from 'react';

interface FormattedTimeProps {
  timestamp: number;
  variant?: 'time' | 'datetime' | 'relative' | 'date';
  className?: string;
}

function formatRelative(timestamp: number): string {
  const diff = Date.now() - timestamp;
  const seconds = Math.floor(diff / 1000);
  if (seconds < 60) return `${seconds}s ago`;
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  return `${Math.floor(hours / 24)}d ago`;
}

function formatTime(timestamp: number, variant: string): string {
  switch (variant) {
    case 'time':
      return new Date(timestamp).toLocaleTimeString('vi-VN');
    case 'datetime':
      return new Date(timestamp).toLocaleString('vi-VN');
    case 'date':
      return new Date(timestamp).toLocaleDateString('vi-VN');
    case 'relative':
      return formatRelative(timestamp);
    default:
      return '';
  }
}

export function FormattedTime({ timestamp, variant = 'datetime', className }: FormattedTimeProps) {
  const formatted = useMemo(
    () => formatTime(timestamp, variant),
    [timestamp, variant]
  );

  if (!formatted) {
    return <span className={className} suppressHydrationWarning>---</span>;
  }

  return <span className={className} suppressHydrationWarning>{formatted}</span>;
}
