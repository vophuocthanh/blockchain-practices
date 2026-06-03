'use client';

import { useState, useEffect } from 'react';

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

export function FormattedTime({ timestamp, variant = 'datetime', className }: FormattedTimeProps) {
  const [formatted, setFormatted] = useState<string>('');

  useEffect(() => {
    switch (variant) {
      case 'time':
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setFormatted(new Date(timestamp).toLocaleTimeString('vi-VN'));
        break;
      case 'datetime':
        setFormatted(new Date(timestamp).toLocaleString('vi-VN'));
        break;
      case 'date':
        setFormatted(new Date(timestamp).toLocaleDateString('vi-VN'));
        break;
      case 'relative':
        setFormatted(formatRelative(timestamp));
        break;
    }
  }, [timestamp, variant]);

  if (!formatted) {
    return <span className={className} suppressHydrationWarning>---</span>;
  }

  return <span className={className} suppressHydrationWarning>{formatted}</span>;
}
