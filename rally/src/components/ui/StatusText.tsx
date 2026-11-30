import React from 'react';
import { CheckCircle2, Clock, AlertCircle, XCircle } from 'lucide-react';

interface StatusTextProps {
  status: string;
  tone?: 'lime' | 'emerald' | 'amber' | 'danger' | 'muted';
}

export const StatusText: React.FC<StatusTextProps> = ({ status, tone }) => {
  const inferred =
    tone ??
    (status === 'Available' ||
    status === 'Confirmed' ||
    status === 'Accepted' ||
    status === 'Ready for pickup' ||
    status === 'Completed' ||
    status === 'Active'
      ? 'lime'
      : status === 'Preparing' || status === 'Pending' || status === 'Upcoming'
        ? 'emerald'
        : status === 'Order placed'
          ? 'amber'
          : status === 'Cancelled' ||
              status === 'Declined' ||
              status === 'Suspended' ||
              status === 'Booked' ||
              status === 'Maintenance'
            ? 'danger'
            : 'muted');

  const colorMap = {
    lime: 'text-[#C8FF42]',
    emerald: 'text-[#80B947]',
    amber: 'text-amber-400',
    danger: 'text-rose-400',
    muted: 'text-[#8B9498]',
  };

  const Icon =
    inferred === 'lime'
      ? CheckCircle2
      : inferred === 'emerald' || inferred === 'amber'
        ? Clock
        : inferred === 'danger'
          ? XCircle
          : AlertCircle;

  return (
    <span
      className={`inline-flex items-center gap-1.5 text-xs font-medium whitespace-nowrap shrink-0 ${colorMap[inferred]}`}
    >
      <Icon className="h-3.5 w-3.5 shrink-0" />
      <span>{status}</span>
    </span>
  );
};
